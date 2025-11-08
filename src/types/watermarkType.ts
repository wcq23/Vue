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
  type: 'text' | 'image';    // 水印类型
  text: string;              // 水印文本
  fontSize: number;          // 字体大小
  color: string;             // 字体颜色
  opacity: number;           // 透明度，范围0-100
  position: WatermarkPosition; // 水印位置
  imageUrl?: string;         // 图片水印的URL（可选）
  font?: string;            // 字体，默认Arial
  rotate?: number;          // 旋转角度，默认0
}

/**
 * 获取默认水印选项
 * @returns 默认水印选项对象
 */
export function getDefaultWatermarkOptions(): WatermarkOptions {
  return {
    type: 'text',
    text: '水印',
    fontSize: 24,
    color: '#000000',
    opacity: 50,
    position: 'bottom-right',
    font: 'Arial',
    rotate: 0
  };
}