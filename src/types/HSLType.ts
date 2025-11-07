// HSL颜色模型类型定义
export interface HSL {
  hue: number;        // 色相，范围0-360
  saturation: number; // 饱和度，范围0到100
  lightness: number;  // 亮度，范围0到100
}

/**
 * 获取默认HSL参数
 * @returns 默认HSL参数
 */
export function getDefaultHSL(): HSL {
  return {
    hue: 0,
    saturation: 0,
    lightness: 0
  };
}