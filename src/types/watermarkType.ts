// 水印位置枚举
export type WatermarkPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'middle-center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

// 水印选项类型定义
export interface WatermarkOptions {
  text: string;              // 水印文本
  fontSize: number;          // 字体大小
  color: string;             // 字体颜色
  opacity: number;           // 透明度，范围0-100
  position: WatermarkPosition; // 水印位置
}

/**
 * 获取默认水印选项
 * @returns 默认水印选项对象
 */
export function getDefaultWatermarkOptions(): WatermarkOptions {
  return {
    text: '水印',
    fontSize: 24,
    color: '#ffffff',
    opacity: 50,
    position: 'bottom-right'
  };
}