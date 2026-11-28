import type { SQLiteDatabase } from 'expo-sqlite';

export const CURRENT_SCHEMA_VERSION = 1;

const LEGACY_TABLES = {
  favorites: ['content_id', 'content_type', 'saved_at'],
  progress: ['meditation_id', 'position_seconds', 'duration_seconds', 'updated_at', 'status'],
  history: ['id', 'meditation_id', 'completed_at', 'duration_seconds', 'source_id'],
  course_progress: ['course_id', 'session_id', 'completed', 'updated_at'],
} as const;

async function tableExists(tx: SQLiteDatabase, name: string): Promise<boolean> {
  const row = await tx.getFirstAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    name,
  );
  return row !== null;
}

async function assertLegacyShape(
  tx: SQLiteDatabase,
  table: keyof typeof LEGACY_TABLES,
): Promise<void> {
  const columns = await tx.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
  const names = new Set(columns.map((column) => column.name));
  const missing = LEGACY_TABLES[table].filter((column) => !names.has(column));
  const expected = new Set<string>(LEGACY_TABLES[table]);
  const unexpected = [...names].filter((column) => !expected.has(column));
  if (missing.length > 0 || unexpected.length > 0) {
    const details = [
      missing.length > 0 ? `missing columns ${missing.join(', ')}` : '',
      unexpected.length > 0 ? `unexpected columns ${unexpected.join(', ')}` : '',
    ].filter(Boolean).join('; ');
    throw new Error(`Cannot migrate legacy ${table}: ${details}`);
  }
}

function localActivityDate(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Cannot migrate invalid completion timestamp: ${timestamp}`);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function migrateVersionZero(database: SQLiteDatabase): Promise<void> {
  await database.withExclusiveTransactionAsync(async (tx) => {
    const versionRow = await tx.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const version = versionRow?.user_version ?? 0;
    if (version >= CURRENT_SCHEMA_VERSION) return;
    if (version !== 0) throw new Error(`Unsupported SQLite schema version: ${version}`);

    const existingLegacyTables: string[] = [];
    for (const table of Object.keys(LEGACY_TABLES) as (keyof typeof LEGACY_TABLES)[]) {
      if (await tableExists(tx, table)) {
        await assertLegacyShape(tx, table);
        existingLegacyTables.push(table);
      }
      if (await tableExists(tx, `__poc_v0_${table}`)) {
        throw new Error(`Cannot migrate: reserved legacy table __poc_v0_${table} already exists`);
      }
    }

    const targetTables = [
      'local_profiles', 'active_session', 'preferences', 'preference_imports',
    ];
    for (const table of targetTables) {
      if (await tableExists(tx, table)) {
        throw new Error(`Cannot migrate: unexpected unversioned table ${table} already exists`);
      }
    }

    for (const table of existingLegacyTables) {
      await tx.execAsync(`ALTER TABLE ${table} RENAME TO __poc_v0_${table}`);
    }

    await tx.execAsync(`
      CREATE TABLE local_profiles (
        profile_id TEXT PRIMARY KEY NOT NULL,
        display_name TEXT NOT NULL CHECK (length(trim(display_name)) > 0),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE active_session (
        singleton_id INTEGER PRIMARY KEY NOT NULL CHECK (singleton_id = 1),
        owner_id TEXT,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE preferences (
        owner_id TEXT PRIMARY KEY NOT NULL,
        theme_mode TEXT NOT NULL DEFAULT 'light' CHECK (theme_mode IN ('light', 'dark', 'system')),
        audio_speed REAL NOT NULL DEFAULT 1,
        selected_breathing_pattern TEXT,
        breathing_duration_minutes INTEGER
      );
      CREATE TABLE preference_imports (
        import_key TEXT PRIMARY KEY NOT NULL,
        imported_at TEXT NOT NULL
      );
      CREATE TABLE favorites (
        owner_id TEXT NOT NULL,
        content_id TEXT NOT NULL,
        content_type TEXT NOT NULL,
        saved_at TEXT NOT NULL,
        PRIMARY KEY (owner_id, content_id, content_type)
      );
      CREATE TABLE progress (
        owner_id TEXT NOT NULL,
        meditation_id TEXT NOT NULL,
        position_seconds INTEGER NOT NULL,
        duration_seconds INTEGER NOT NULL,
        updated_at TEXT NOT NULL,
        status TEXT NOT NULL,
        PRIMARY KEY (owner_id, meditation_id)
      );
      CREATE TABLE history (
        owner_id TEXT NOT NULL,
        id TEXT NOT NULL,
        meditation_id TEXT NOT NULL,
        completed_at TEXT NOT NULL,
        duration_seconds INTEGER NOT NULL,
        source_id TEXT,
        activity_date TEXT NOT NULL,
        PRIMARY KEY (owner_id, id)
      );
      CREATE TABLE course_progress (
        owner_id TEXT NOT NULL,
        course_id TEXT NOT NULL,
        session_id TEXT NOT NULL,
        completed INTEGER NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (owner_id, course_id, session_id)
      );
      INSERT INTO active_session (singleton_id, owner_id, updated_at)
      VALUES (1, NULL, '${new Date().toISOString()}');
    `);

    if (existingLegacyTables.includes('favorites')) {
      await tx.execAsync(`
        INSERT INTO favorites (owner_id, content_id, content_type, saved_at)
        SELECT 'guest', content_id, content_type, saved_at FROM __poc_v0_favorites;
      `);
    }
    if (existingLegacyTables.includes('progress')) {
      await tx.execAsync(`
        INSERT INTO progress (owner_id, meditation_id, position_seconds, duration_seconds, updated_at, status)
        SELECT 'guest', meditation_id, position_seconds, duration_seconds, updated_at, status
        FROM __poc_v0_progress;
      `);
    }
    if (existingLegacyTables.includes('course_progress')) {
      await tx.execAsync(`
        INSERT INTO course_progress (owner_id, course_id, session_id, completed, updated_at)
        SELECT 'guest', course_id, session_id, completed, updated_at FROM __poc_v0_course_progress;
      `);
    }
    if (existingLegacyTables.includes('history')) {
      const rows = await tx.getAllAsync<{
        id: string;
        meditation_id: string;
        completed_at: string;
        duration_seconds: number;
        source_id: string | null;
      }>('SELECT id, meditation_id, completed_at, duration_seconds, source_id FROM __poc_v0_history');
      for (const row of rows) {
        await tx.runAsync(
          `INSERT INTO history (owner_id, id, meditation_id, completed_at, duration_seconds, source_id, activity_date)
           VALUES ('guest', ?, ?, ?, ?, ?, ?)`,
          row.id,
          row.meditation_id,
          row.completed_at,
          row.duration_seconds,
          row.source_id,
          localActivityDate(row.completed_at),
        );
      }
    }

    for (const table of existingLegacyTables) {
      await tx.execAsync(`DROP TABLE __poc_v0_${table}`);
    }
    await tx.execAsync(`PRAGMA user_version = ${CURRENT_SCHEMA_VERSION}`);
  });
}

export async function migrateDatabase(database: SQLiteDatabase): Promise<void> {
  const current = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((current?.user_version ?? 0) > CURRENT_SCHEMA_VERSION) {
    throw new Error(`Database schema is newer than this app (${current?.user_version})`);
  }
  if ((current?.user_version ?? 0) === CURRENT_SCHEMA_VERSION) return;
  await migrateVersionZero(database);
}
