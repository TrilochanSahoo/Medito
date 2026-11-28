import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import { MockSleepRepository } from '../../../repositories/mock/MockSleepRepository';
import type { Meditation, SleepContent } from '../../../types/content';
import type { AudioTrack } from '../../../services/audio/types';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { useAppSelector } from '../../../store/hooks';
import { localImages } from '../../../utils/assets';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { useAppTheme } from '../../../theme/provider';
import { AppIcon } from '../../../components/icons/AppIcon';
import { Minus, Pause, Play, Plus, X } from 'lucide-react-native';
import { radius, spacing, typography } from '../../../theme/tokens';

const meditations = new MockMeditationRepository();
const sleepCatalog = new MockSleepRepository();

function formatTime(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

function toMeditationTrack(item: Meditation): AudioTrack {
  return { id: item.id, contentType: 'meditation', title: item.title, artist: item.narratorName ?? null, artworkUri: item.artworkUri, audioUri: item.audioUri, durationSeconds: item.durationSeconds, loops: false };
}

function toSleepTrack(item: SleepContent): AudioTrack {
  return { id: item.id, contentType: 'sleep', title: item.title, artist: null, artworkUri: item.artworkUri, audioUri: item.audioUri ?? '', durationSeconds: item.durationSeconds ?? 1800, loops: item.loops };
}

export function PlayerScreen() {
  const { colors } = useAppTheme();
  const ownerId = useAppSelector((root) => root.session.ownerId);
  const route = useRoute<RouteProp<RootStackParamList, 'PlayerModal'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const playback = useAudioPlayer();
  const { prepare } = playback;
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [seekWidth, setSeekWidth] = useState(1);

  const loadTrack = useCallback(async () => {
    setLoadError(null);
    if (!ownerId) { setLoadError('Choose a guest or local profile before playing audio.'); return; }
    try {
      let nextTrack: AudioTrack;
      if (route.params.sleepContentId) {
        const result = await sleepCatalog.getContent(route.params.sleepContentId);
        if (result.status !== 'available' || !result.content.audioUri) throw new Error('This Sleep item has no verified audio file in this build.');
        nextTrack = toSleepTrack(result.content);
      } else if (route.params.meditationId) {
        const item = await meditations.getMeditation(route.params.meditationId);
        if (!item) throw new Error('This meditation is not available.');
        nextTrack = toMeditationTrack(item);
      } else {
        throw new Error('No audio item was selected.');
      }
      setTrack(nextTrack);
      await prepare(nextTrack, ownerId, route.params.positionSeconds);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'This audio could not be loaded.');
    }
  }, [ownerId, prepare, route.params.meditationId, route.params.positionSeconds, route.params.sleepContentId]);

  useEffect(() => { void Promise.resolve().then(loadTrack); }, [loadTrack]);
  useEffect(() => {
    if (playback.state.status === 'completed' && playback.state.activeContentType === 'meditation' && playback.state.activeContentId) {
      navigation.replace('Completion', { meditationId: playback.state.activeContentId, durationSeconds: playback.state.durationSeconds });
    }
  }, [navigation, playback.state.activeContentId, playback.state.activeContentType, playback.state.durationSeconds, playback.state.status]);

  const cycleSpeed = () => {
    const values = [0.8, 1, 1.2];
    const next = values[(values.indexOf(playback.state.playbackRate) + 1) % values.length];
    playback.setPlaybackRate(next);
  };
  const cycleRepeat = () => {
    const values = ['off', 'once', 'forever'] as const;
    const index = values.indexOf(playback.state.repeatMode);
    playback.setRepeatMode(values[(index + 1) % values.length]);
  };
  const setVolumeBy = (delta: number) => {
    const next = Math.max(0, Math.min(1, Math.round((playback.state.volume + delta) * 10) / 10));
    playback.setVolume(next);
  };

  if (loadError) return <ErrorView message={loadError} onRetry={() => void loadTrack()} />;
  if (!track) return <LoadingView label="Loading player" />;

  const duration = Math.max(1, playback.state.durationSeconds || track.durationSeconds);
  const position = Math.min(duration, Math.max(0, playback.state.positionSeconds));
  const isPlaying = playback.state.status === 'playing' || playback.state.status === 'buffering';
  const title = playback.state.title ?? track.title;
  const artist = playback.state.artist ?? track.artist;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ height: 300, position: 'relative' }}>
        <Image source={localImages[track.artworkUri]} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(25,36,31,0.18)' }} />
        <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Minimize player and keep audio playing" style={{ position: 'absolute', top: 44, left: 18, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
          <AppIcon icon={X} size={24} color={colors.text} />
        </Pressable>
      </View>
      <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl }}>
        <Text style={[typography.title, { color: colors.text, textAlign: 'center' }]}>{title}</Text>
        {artist ? <Text style={[typography.label, { color: colors.textSecondary, marginTop: spacing.xs }]}>With {artist}</Text> : null}
        <View style={{ width: '100%', marginTop: spacing.xxl }}>
          <View style={{ height: 28, justifyContent: 'center' }} onLayout={(event) => setSeekWidth(event.nativeEvent.layout.width)} onStartShouldSetResponder={() => true} onResponderRelease={(event) => void playback.seekTo((event.nativeEvent.locationX / seekWidth) * duration)} accessibilityRole="adjustable" accessibilityLabel="Playback position" accessibilityValue={{ min: 0, max: duration, now: position }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(event) => void playback.seekTo(position + (event.nativeEvent.actionName === 'increment' ? 15 : -15))}>
            <View style={{ height: 4, backgroundColor: colors.border, borderRadius: radius.round }}><View style={{ height: 4, width: `${(position / duration) * 100}%`, backgroundColor: colors.primary, borderRadius: radius.round }} /></View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={[typography.caption, { color: colors.textSecondary }]}>{formatTime(position)}</Text><Text style={[typography.caption, { color: colors.textSecondary }]}>{formatTime(duration)}</Text></View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '78%', marginTop: spacing.lg }}>
          <Pressable onPress={() => void playback.seekTo(position - 15)} accessibilityRole="button" accessibilityLabel="Skip back 15 seconds" style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}><Text style={[typography.label, { color: colors.text }]}>−15</Text></Pressable>
          <Pressable onPress={() => void playback.togglePlayback()} accessibilityRole="button" accessibilityLabel={isPlaying ? 'Pause audio' : 'Play audio'} style={{ width: 78, height: 78, borderRadius: 39, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary }}><AppIcon icon={isPlaying ? Pause : Play} size={26} color={colors.onPrimary} /></Pressable>
          <Pressable onPress={() => void playback.seekTo(position + 15)} accessibilityRole="button" accessibilityLabel="Skip forward 15 seconds" style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}><Text style={[typography.label, { color: colors.text }]}>+15</Text></Pressable>
        </View>
        {playback.state.status === 'loading' || playback.state.status === 'buffering' ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.md }]}>Loading audio…</Text> : null}
        {playback.state.status === 'interrupted' ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.accent, marginTop: spacing.md }]}>Audio was interrupted. Press play to resume.</Text> : null}
        {playback.state.error ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.error, marginTop: spacing.md }]}>{playback.state.error}</Text> : null}
        {playback.state.notificationControlsAvailable === false ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.md }]}>Notification permission was declined. In-app playback remains available; Android notification controls may be unavailable.</Text> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xl, marginTop: spacing.lg }}>
          <Pressable onPress={cycleSpeed} accessibilityRole="button" accessibilityLabel="Change playback speed"><Text style={[typography.label, { color: colors.primary }]}>{playback.state.playbackRate.toFixed(1)}×</Text></Pressable>
          <Pressable onPress={cycleRepeat} accessibilityRole="button" accessibilityLabel={`Repeat ${playback.state.repeatMode}`}><Text style={[typography.label, { color: playback.state.repeatMode === 'off' ? colors.textSecondary : colors.primary }]}>Repeat: {playback.state.repeatMode}</Text></Pressable>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg, marginTop: spacing.md }}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>Volume {Math.round(playback.state.volume * 100)}%</Text>
          <Pressable onPress={() => setVolumeBy(-0.1)} accessibilityRole="button" accessibilityLabel="Lower volume"><AppIcon icon={Minus} size={20} color={colors.primary} /></Pressable>
          <Pressable onPress={() => setVolumeBy(0.1)} accessibilityRole="button" accessibilityLabel="Raise volume"><AppIcon icon={Plus} size={20} color={colors.primary} /></Pressable>
        </View>
        {track.contentType === 'sleep' && !playback.state.error ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.md }]}>Background playback is available on supported native builds.</Text> : null}
      </View>
    </ScrollView>
  );
}
