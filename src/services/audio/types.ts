export type AudioTrack = {
  id: string;
  contentType: 'meditation' | 'sleep';
  title: string;
  artist: string | null;
  artworkUri: string;
  audioUri: string;
  durationSeconds: number;
  loops: boolean;
};
