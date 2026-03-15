export type ThemeCategory = 'scripture' | 'song' | 'general';

export interface Theme {
  id: string;
  name: string;
  category: ThemeCategory;
  backgroundType: 'solid' | 'image' | 'video';
  backgroundColor: string;
  backgroundAssetId: string | null;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  textAlign: 'left' | 'center' | 'right';
  lineHeight: number;
  verticalAlign: 'top' | 'center' | 'bottom';
  padding: number;
  dropShadow: boolean;
  shadowColor: string;
  shadowBlur: number;
  createdAt: number;
  updatedAt: number;
}
