export type MediaType = 'image' | 'video';

export interface MediaAsset {
  id: string;
  name: string;
  filePath: string;
  mediaType: MediaType;
  mimeType: string;
  width: number | null;
  height: number | null;
  durationMs: number | null;
  thumbnail: string | null;
  createdAt: number;
}
