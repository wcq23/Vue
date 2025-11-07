// 色调映射配置类型定义
export enum ToneMappingType {
  Reinhard = 'Reinhard',
  ACES = 'ACES',
  Filmic = 'Filmic',
}

export interface ReinhardParams {
  a: number;           // 暗区亮度调整
  maxLuminance: number; // 最大亮度
}

export interface ACESParams {
  exposure: number;     // 曝光
  contrast: number;     // 对比度
}

export interface FilmicParams {
  contrast: number;     // 对比度
  shoulderStrength: number; // 肩部强度
  midtoneContrast: number;  // 中间调对比度
  blacksStrength: number;   // 黑色强度
}

export type ToneMappingParams = ReinhardParams | ACESParams | FilmicParams;

export interface ToneMappingConfig {
  type: ToneMappingType;
  params: ToneMappingParams;
}