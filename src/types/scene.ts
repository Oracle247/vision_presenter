export interface SceneTemplate {
  id: string;
  name: string;
  layers: SceneLayerConfig[];
  createdAt: number;
  updatedAt: number;
}

export interface SceneLayerConfig {
  type: 'background' | 'media' | 'lyrics' | 'overlay';
  enabled: boolean;
  config: BackgroundConfig | MediaConfig | LyricsConfig | OverlayConfig;
}

export interface BackgroundConfig {
  type: 'solid' | 'image' | 'video';
  color?: string;
  assetId?: string;
  src?: string;
  opacity?: number;
}

export interface MediaConfig {
  assetId?: string;
  src?: string;
  fit: 'cover' | 'contain' | 'fill';
  opacity?: number;
}

export interface LyricsConfig {
  text: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  align: 'left' | 'center' | 'right';
  lineHeight: number;
  dropShadow: boolean;
  shadowColor: string;
  shadowBlur: number;
  verticalAlign: 'top' | 'center' | 'bottom';
  padding: number;
  /** Optional scripture reference shown below the text (e.g. "John 3:16 (KJV)") */
  reference?: string;
}

export interface OverlayConfig {
  showTimer: boolean;
  showLogo: boolean;
  logoAssetId?: string;
  logoPosition: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  logoScale: number;
  timerFontSize: number;
  timerColor: string;
  timerPosition: 'top-center' | 'bottom-center' | 'center';
}

/** Fully resolved scene ready for rendering (all asset URLs resolved) */
export interface ResolvedScene {
  background: BackgroundConfig | null;
  media: MediaConfig | null;
  lyrics: LyricsConfig | null;
  overlay: OverlayConfig | null;
}
