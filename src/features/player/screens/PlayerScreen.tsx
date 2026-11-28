import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import { LocalProgressRepository } from '../../../repositories/local/LocalProgressRepository';
import type { Meditation } from '../../../types/content';
import { localAudio, localImages } from '../../../utils/assets';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';
import { clampSeconds } from '../../../utils/player';
import { useAppSelector } from '../../../store/hooks';
import { AppIcon } from '../../../components/icons/AppIcon';
import { Pause, Play, X } from 'lucide-react-native';
import { LocalPreferenceRepository } from '../../../repositories/local/LocalPreferenceRepository';

const catalog = new MockMeditationRepository();
const progressRepository = new LocalProgressRepository();
const preferences = new LocalPreferenceRepository();

function formatTime(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const minutes = Math.floor(safe / 60);
  return `${minutes}:${String(safe % 60).padStart(2, '0')}`;
}

export function PlayerScreen() {
  const { colors } = useAppTheme();
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const route = useRoute<RouteProp<RootStackParamList, 'PlayerModal'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [meditation, setMeditation] = useState<Meditation | null>(null);
  const [initialPosition, setInitialPosition] = useState(route.params.positionSeconds ?? 0);
  const [seekWidth, setSeekWidth] = useState(1);
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [speed, setSpeed] = useState(1);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!ownerId) return;
    void Promise.all([
      catalog.getMeditation(route.params.meditationId),
      progressRepository.getPosition(ownerId, route.params.meditationId),
    ]).then(([item, saved]) => {
      setMeditation(item);
      if (saved && route.params.positionSeconds === undefined) setInitialPosition(saved.positionSeconds);
    });
  }, [ownerId, route.params.meditationId, route.params.positionSeconds]);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    });
  }, []);

  const source = meditation ? (localAudio[meditation.audioUri] as never) : null;
  const player = useAudioPlayer(source, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    let active = true;
    if (!ownerId) return () => { active = false; };
    void preferences.getProfilePreferences(ownerId).then((value) => {
      if (!active) return;
      setSpeed(value.audioSpeed);
      player.setPlaybackRate(value.audioSpeed);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [ownerId, player]);

  useEffect(() => {
    if (!meditation || !status.isLoaded) return;
    if (initialPosition > 0) {
      player.seekTo(initialPosition);
    }
  }, [meditation, status.isLoaded, initialPosition, player]);

  useEffect(() => {
    if (!meditation || !ownerId) return;
    void progressRepository.savePosition(
      ownerId,
      meditation.id,
      Math.max(0, Math.floor(status.currentTime)),
      Math.max(1, Math.floor(status.duration || meditation.durationSeconds)),
    );
  }, [meditation, ownerId, status.currentTime, status.duration]);

  useEffect(() => {
    if (!meditation || !ownerId) return;
    const duration = Math.max(1, status.duration || meditation.durationSeconds);
    if (!completedRef.current && status.didJustFinish) {
      completedRef.current = true;
      const playbackId = `${meditation.id}-${Date.now()}`;
      void progressRepository.complete(ownerId, playbackId, meditation.id, duration);
      navigation.replace('Completion', { meditationId: meditation.id, durationSeconds: duration });
    }
  }, [meditation, ownerId, status.didJustFinish, status.duration, navigation]);

  if (!meditation) return <LoadingView label="Loading player" />;

  const duration = Math.max(1, status.duration || meditation.durationSeconds);
  const position = Math.min(duration, Math.max(0, status.currentTime));

  const togglePlayback = () => {
    if (status.playing) {
      player.pause();
    } else {
      player.setActiveForLockScreen(true, {
        title: meditation.title,
        artist: meditation.narratorName ?? 'Meditation',
      });
      player.play();
    }
  };

  const seek = (seconds: number) => {
    const next = clampSeconds(seconds, duration);
    player.seekTo(next);
  };

  const cycleSpeed = () => {
    const values = [0.8, 1, 1.2];
    const next = values[(values.indexOf(speed) + 1) % values.length];
    setSpeed(next);
    player.setPlaybackRate(next);
    if (ownerId) {
      void preferences.updateProfilePreferences(ownerId, { audioSpeed: next }).catch(() => {
        Alert.alert('Preference not saved', 'Playback speed changed for this session, but could not be saved to your profile.');
      });
    }
  };

  const toggleRepeat = () => {
    const next = !repeatEnabled;
    setRepeatEnabled(next);
    // expo-audio exposes looping as a mutable player property.
    // eslint-disable-next-line react-hooks/immutability
    player.loop = next;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ height: 300, position: 'relative' }}>
        <Image source={localImages[meditation.artworkUri]} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(25,36,31,0.18)' }} />
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Close player"
          style={{ position: 'absolute', top: 44, left: 18, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}
        >
          <AppIcon icon={X} size={24} color={colors.text} />
        </Pressable>
      </View>

      <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.xl }}>
        <Text style={[typography.title, { color: colors.text, textAlign: 'center' }]}>{meditation.title}</Text>
        {meditation.narratorName ? (
          <Text style={[typography.label, { color: colors.textSecondary, marginTop: spacing.xs }]}>With {meditation.narratorName}</Text>
        ) : null}

        <View style={{ width: '100%', marginTop: spacing.xxl }}>
          <View
            style={{ height: 24, justifyContent: 'center' }}
            onLayout={(event) => setSeekWidth(event.nativeEvent.layout.width)}
            onStartShouldSetResponder={() => true}
            onResponderRelease={(event) => seek((event.nativeEvent.locationX / seekWidth) * duration)}
          >
            <View style={{ height: 4, backgroundColor: colors.border, borderRadius: radius.round }}>
              <View style={{ height: 4, width: `${(position / duration) * 100}%`, backgroundColor: colors.primary, borderRadius: radius.round }} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>{formatTime(position)}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>{formatTime(duration)}</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '78%', marginTop: spacing.lg }}>
          <Pressable onPress={() => seek(position - 15)} accessibilityRole="button" accessibilityLabel="Skip back 15 seconds" style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[typography.label, { color: colors.text }]}>−15</Text>
          </Pressable>
          <Pressable
            onPress={togglePlayback}
            accessibilityRole="button"
            accessibilityLabel={status.playing ? 'Pause meditation' : 'Play meditation'}
            style={{ width: 78, height: 78, borderRadius: 39, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary }}
          >
            <AppIcon icon={status.playing ? Pause : Play} size={26} color={colors.onPrimary} />
          </Pressable>
          <Pressable onPress={() => seek(position + 15)} accessibilityRole="button" accessibilityLabel="Skip forward 15 seconds" style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[typography.label, { color: colors.text }]}>+15</Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', gap: spacing.xl, marginTop: spacing.md }}>
          <Pressable onPress={cycleSpeed} accessibilityRole="button" accessibilityLabel="Change playback speed">
            <Text style={[typography.label, { color: colors.primary }]}>{speed.toFixed(1)}×</Text>
          </Pressable>
          <Pressable onPress={toggleRepeat} accessibilityRole="button" accessibilityLabel="Toggle repeat">
            <Text style={[typography.label, { color: repeatEnabled ? colors.primary : colors.textSecondary }]}>Repeat</Text>
          </Pressable>
        </View>

        {status.isBuffering ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.md }]}>Loading audio...</Text> : null}
      </View>
    </View>
  );
}
