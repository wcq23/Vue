// 美颜参数类型定义
export interface BeautifyParams {
  smoothStrength: number;  // 磨皮强度 (0-100)
  brightness: number;      // 亮度调整 (-50 到 50)
  contrast: number;        // 对比度调整 (-50 到 50)
  skinTone: number;        // 肤色调整 (-50 到 50)
}

/**
 * 获取默认美颜参数
 * @returns 默认美颜参数对象
 */
export function getDefaultBeautifyParams(): BeautifyParams {
  return {
    smoothStrength: 30,
    brightness: 10,
    contrast: 10,
    skinTone: 5
  };
}