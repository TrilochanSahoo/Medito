import { useAppSelector } from '../../../store/hooks';
import { audioPlaybackService } from '../../../services/audio/AudioPlaybackService';

const controls = {
  prepare: audioPlaybackService.prepare.bind(audioPlaybackService),
  play: audioPlaybackService.play.bind(audioPlaybackService),
  pause: audioPlaybackService.pause.bind(audioPlaybackService),
  togglePlayback: audioPlaybackService.togglePlayback.bind(audioPlaybackService),
  seekTo: audioPlaybackService.seekTo.bind(audioPlaybackService),
  setRepeatMode: audioPlaybackService.setRepeatMode.bind(audioPlaybackService),
  setPlaybackRate: audioPlaybackService.setPlaybackRate.bind(audioPlaybackService),
  setVolume: audioPlaybackService.setVolume.bind(audioPlaybackService),
};

export function useAudioPlayer() {
  const state = useAppSelector((root) => root.player);
  return { ...controls, state };
}
