import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { Gauge, Minus, Pause, Play, Plus, Repeat, RotateCcw, RotateCw, Volume2, X } from 'lucide-react-native';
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
  const insets = useSafeAreaInsets();
  const ownerId = useAppSelector((root) => root.session.ownerId);
  const route = useRoute<RouteProp<RootStackParamList, 'PlayerModal'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const playback = useAudioPlayer();
  const { prepare, play } = playback;
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [seekWidth, setSeekWidth] = useState(1);
  const [scrubPosition, setScrubPosition] = useState<number | null>(null);
  const togglePending = useRef(false);
  const [toggleBusy, setToggleBusy] = useState(false);
  const [playScale] = useState(() => new Animated.Value(1));
  const isPlaying = playback.state.status === 'playing' || playback.state.status === 'buffering';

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
      const prepared = await prepare(nextTrack, ownerId, route.params.positionSeconds);
      if (!prepared) return;
      if (route.params.autoPlay) await play();
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'This audio could not be loaded.');
    }
  }, [ownerId, play, prepare, route.params.autoPlay, route.params.meditationId, route.params.positionSeconds, route.params.sleepContentId]);

  useEffect(() => { void Promise.resolve().then(loadTrack); }, [loadTrack]);
  useEffect(() => {
    if (playback.state.status === 'completed' && playback.state.activeContentType === 'meditation' && playback.state.activeContentId) {
      navigation.replace('Completion', { meditationId: playback.state.activeContentId, durationSeconds: playback.state.durationSeconds });
    }
  }, [navigation, playback.state.activeContentId, playback.state.activeContentType, playback.state.durationSeconds, playback.state.status]);

  const cycleSpeed = () => {
    const values = [0.6, 0.7, 0.8, 0.9, 1];
    const index = values.indexOf(playback.state.playbackRate);
    playback.setPlaybackRate(values[(index + 1) % values.length]);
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

  useEffect(() => {
    Animated.spring(playScale, { toValue: isPlaying ? 1.06 : 1, speed: 22, bounciness: 5, useNativeDriver: true }).start();
  }, [isPlaying, playScale]);

  if (loadError) return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Close player" style={{ minHeight: 52, paddingHorizontal: spacing.lg, justifyContent: 'center' }}><AppIcon icon={X} size={26} color={colors.text} /></Pressable>
      <View style={{ flex: 1, justifyContent: 'center' }}><ErrorView message={loadError} onRetry={() => void loadTrack()} /></View>
    </View>
  );
  if (!track) return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Close player" style={{ minHeight: 52, paddingHorizontal: spacing.lg, justifyContent: 'center' }}><AppIcon icon={X} size={26} color={colors.text} /></Pressable>
      <LoadingView label="Loading player" />
    </View>
  );

  const duration = Math.max(1, playback.state.durationSeconds || track.durationSeconds);
  const position = Math.min(duration, Math.max(0, playback.state.positionSeconds));
  const title = playback.state.title ?? track.title;
  const artist = playback.state.artist ?? track.artist;
  const visiblePosition = scrubPosition ?? position;
  const canToggle = ['ready', 'playing', 'paused', 'buffering', 'interrupted', 'error'].includes(playback.state.status);

  const seekFromTouch = (locationX: number) => {
    setScrubPosition((Math.max(0, Math.min(seekWidth, locationX)) / seekWidth) * duration);
  };
  const togglePlayback = async () => {
    if (togglePending.current || !canToggle) return;
    togglePending.current = true;
    setToggleBusy(true);
    try {
      if (playback.state.status === 'error') {
        if (ownerId && await prepare(track, ownerId, position)) await play();
      } else {
        await playback.togglePlayback();
      }
    } finally {
      togglePending.current = false;
      setToggleBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#111111' }}>
      <Image source={localImages[track.artworkUri]} blurRadius={24} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" />
      <View pointerEvents="none" style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(10,10,10,0.64)' }} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + spacing.xl, paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.sm, paddingHorizontal: spacing.lg }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: spacing.xxl }}>
          <Text style={[typography.title, { color: '#FFFFFF', textAlign: 'center', fontSize: 32, lineHeight: 40 }]}>{title}</Text>
          {artist ? <Text style={[typography.heading, { color: '#FFFFFF', marginTop: spacing.xl }]}>{artist}</Text> : null}
          <View style={{ width: '100%', maxWidth: 620, marginTop: spacing.xxl }}>
            <View
              style={{ height: 36, justifyContent: 'center', position: 'relative' }}
              onLayout={(event) => setSeekWidth(Math.max(1, event.nativeEvent.layout.width))}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={(event) => seekFromTouch(event.nativeEvent.locationX)}
              onResponderMove={(event) => seekFromTouch(event.nativeEvent.locationX)}
              onResponderRelease={(event) => {
                const target = (Math.max(0, Math.min(seekWidth, event.nativeEvent.locationX)) / seekWidth) * duration;
                setScrubPosition(null);
                void playback.seekTo(target);
              }}
              onResponderTerminate={() => setScrubPosition(null)}
              accessibilityRole="adjustable"
              accessibilityLabel="Playback position"
              accessibilityValue={{ min: 0, max: duration, now: visiblePosition }}
              accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
              onAccessibilityAction={(event) => void playback.seekTo(visiblePosition + (event.nativeEvent.actionName === 'increment' ? 15 : -15))}
            >
              <View style={{ height: 5, backgroundColor: 'rgba(255,255,255,0.28)', borderRadius: radius.round }}><View style={{ height: 5, width: `${(visiblePosition / duration) * 100}%`, backgroundColor: '#FFFFFF', borderRadius: radius.round }} /></View>
              <View pointerEvents="none" style={{ position: 'absolute', left: Math.max(0, Math.min(seekWidth - 14, (visiblePosition / duration) * seekWidth - 7)), width: 14, height: 14, borderRadius: 7, backgroundColor: '#FFFFFF' }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={[typography.body, { color: '#FFFFFF' }]}>{formatTime(visiblePosition)}</Text><Text style={[typography.body, { color: '#FFFFFF' }]}>{formatTime(duration)}</Text></View>
          </View>
          <Animated.View style={{ transform: [{ scale: playScale }], marginTop: spacing.xl }}>
            <Pressable onPress={() => void togglePlayback()} disabled={!canToggle || toggleBusy} accessibilityRole="button" accessibilityLabel={isPlaying ? 'Pause audio' : 'Play audio'} accessibilityState={{ disabled: !canToggle || toggleBusy, busy: toggleBusy }} style={({ pressed }) => ({ width: 82, height: 82, borderRadius: 41, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', opacity: !canToggle || toggleBusy ? 0.55 : pressed ? 0.84 : 1 })}>
              <AppIcon icon={isPlaying ? Pause : Play} size={32} color="#171717" fill="#171717" strokeWidth={1.8} />
            </Pressable>
          </Animated.View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '82%', maxWidth: 440, marginTop: spacing.lg }}>
            <Pressable onPress={() => void playback.seekTo(position - 15)} accessibilityRole="button" accessibilityLabel="Skip back 15 seconds" style={({ pressed }) => ({ width: 60, height: 56, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.68 : 1 })}>
              <View style={{ alignItems: 'center', justifyContent: 'center' }}><AppIcon icon={RotateCcw} size={38} color="#FFFFFF" strokeWidth={1.6} /><Text style={{ position: 'absolute', color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>15</Text></View>
            </Pressable>
            <Pressable onPress={cycleRepeat} accessibilityRole="button" accessibilityLabel={`Repeat ${playback.state.repeatMode}`} style={({ pressed }) => ({ width: 60, height: 56, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.68 : 1 })}>
              <View style={{ alignItems: 'center' }}><AppIcon icon={Repeat} size={25} color="#FFFFFF" strokeWidth={playback.state.repeatMode === 'off' ? 1.5 : 2.2} /><Text style={{ color: '#FFFFFF', fontSize: 10, marginTop: 2 }}>{playback.state.repeatMode === 'forever' ? 'Always' : playback.state.repeatMode === 'once' ? 'Once' : 'Off'}</Text></View>
            </Pressable>
            <Pressable onPress={() => void playback.seekTo(position + 15)} accessibilityRole="button" accessibilityLabel="Skip forward 15 seconds" style={({ pressed }) => ({ width: 60, height: 56, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.68 : 1 })}>
              <View style={{ alignItems: 'center', justifyContent: 'center' }}><AppIcon icon={RotateCw} size={38} color="#FFFFFF" strokeWidth={1.6} /><Text style={{ position: 'absolute', color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>15</Text></View>
            </Pressable>
          </View>
          {playback.state.status === 'loading' || playback.state.status === 'buffering' ? <Text style={[typography.caption, { color: '#E0E0E0', marginTop: spacing.sm }]}>Loading audio…</Text> : null}
          {playback.state.status === 'interrupted' ? <Text accessibilityRole="alert" style={[typography.caption, { color: '#FFFFFF', marginTop: spacing.sm }]}>Audio was interrupted. Press play to resume.</Text> : null}
          {playback.state.error ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.error, marginTop: spacing.sm }]}>{playback.state.error}</Text> : null}
          {playback.state.notificationControlsAvailable === false ? <Text accessibilityRole="alert" style={[typography.caption, { color: '#D0D0D0', textAlign: 'center', marginTop: spacing.sm }]}>In-app playback remains available. Android notification controls may be unavailable.</Text> : null}
        </View>
        <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)', marginTop: spacing.md, paddingTop: spacing.sm }}>
          <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Close player" style={({ pressed }) => ({ width: 48, height: 48, alignItems: 'flex-start', justifyContent: 'center', opacity: pressed ? 0.68 : 1 })}><AppIcon icon={X} size={27} color="#FFFFFF" strokeWidth={1.8} /></Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <AppIcon icon={Volume2} size={20} color="#FFFFFF" strokeWidth={1.8} />
            <Pressable onPress={() => setVolumeBy(-0.1)} accessibilityRole="button" accessibilityLabel="Lower volume" style={({ pressed }) => ({ width: 32, height: 44, justifyContent: 'center', opacity: pressed ? 0.65 : 1 })}><AppIcon icon={Minus} size={20} color="#FFFFFF" strokeWidth={1.8} /></Pressable>
            <Text style={[typography.caption, { color: '#FFFFFF', minWidth: 38, textAlign: 'center' }]}>{Math.round(playback.state.volume * 100)}%</Text>
            <Pressable onPress={() => setVolumeBy(0.1)} accessibilityRole="button" accessibilityLabel="Raise volume" style={({ pressed }) => ({ width: 32, height: 44, justifyContent: 'center', opacity: pressed ? 0.65 : 1 })}><AppIcon icon={Plus} size={20} color="#FFFFFF" strokeWidth={1.8} /></Pressable>
          </View>
          <Pressable onPress={cycleSpeed} accessibilityRole="button" accessibilityLabel="Change playback speed" style={({ pressed }) => ({ minWidth: 48, minHeight: 48, alignItems: 'flex-end', justifyContent: 'center', opacity: pressed ? 0.68 : 1 })}>
            <View style={{ alignItems: 'center' }}><AppIcon icon={Gauge} size={20} color="#FFFFFF" strokeWidth={1.8} /><Text style={{ color: '#FFFFFF', fontSize: 12, marginTop: 2 }}>{playback.state.playbackRate.toFixed(1)}x</Text></View>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
