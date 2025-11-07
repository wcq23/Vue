import { CanvasContext } from '../types/contextType';
import { WatermarkOptions } from '../types/watermarkType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 向图像添加水印
 * @param canvasContext Canvas上下文
 * @param options 水印选项
 */
export function addWatermark(canvasContext: CanvasContext, options: WatermarkOptions): void {
  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return;
  }

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  const undoRedoStore = useUndoRedoStore();
  
  try {
    // 设置字体样式
    ctx.font = `${options.fontSize}px Arial`;
    ctx.fillStyle = options.color;
    ctx.globalAlpha = options.opacity / 100;
    
    // 根据位置计算水印坐标
    const position = calculateWatermarkPosition(options.position, canvas.width, canvas.height, ctx, options.text);
    
    // 绘制水印
    ctx.fillText(options.text, position.x, position.y);
    
    // 重置透明度
    ctx.globalAlpha = 1.0;
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log('Watermark added successfully');
  } catch (error) {
    console.error('Failed to add watermark:', error);
  }
}

/**
 * 计算水印位置坐标
 */
function calculateWatermarkPosition(
  position: string,
  canvasWidth: number,
  canvasHeight: number,
  ctx: CanvasRenderingContext2D,
  text: string
): { x: number; y: number } {
  // 获取文本尺寸
  const textMetrics = ctx.measureText(text);
  const textHeight = parseInt(ctx.font) || 20;
  
  // 边距
  const margin = 20;
  
  switch (position.toLowerCase()) {
    case 'top-left':
      return {
        x: margin,
        y: margin + textHeight
      };
    case 'top-center':
      return {
        x: canvasWidth / 2 - textMetrics.width / 2,
        y: margin + textHeight
      };
    case 'top-right':
      return {
        x: canvasWidth - margin - textMetrics.width,
        y: margin + textHeight
      };
    case 'middle-left':
      return {
        x: margin,
        y: canvasHeight / 2 + textHeight / 2
      };
    case 'middle-center':
      return {
        x: canvasWidth / 2 - textMetrics.width / 2,
        y: canvasHeight / 2 + textHeight / 2
      };
    case 'middle-right':
      return {
        x: canvasWidth - margin - textMetrics.width,
        y: canvasHeight / 2 + textHeight / 2
      };
    case 'bottom-left':
      return {
        x: margin,
        y: canvasHeight - margin
      };
    case 'bottom-center':
      return {
        x: canvasWidth / 2 - textMetrics.width / 2,
        y: canvasHeight - margin
      };
    case 'bottom-right':
    default:
      return {
        x: canvasWidth - margin - textMetrics.width,
        y: canvasHeight - margin
      };
  }
}

/**
 * 获取默认水印选项
 */
export function getDefaultWatermarkOptions(): WatermarkOptions {
  return {
    text: 'Watermark',
    fontSize: 30,
    color: 'rgba(255, 255, 255, 0.5)',
    opacity: 50,
    position: 'bottom-right'
  };
}

/**
 * 获取可用的水印位置选项
 */
export function getWatermarkPositionOptions(): Array<{ value: string; label: string }> {
  return [
    { value: 'top-left', label: '左上角' },
    { value: 'top-center', label: '上中' },
    { value: 'top-right', label: '右上角' },
    { value: 'middle-left', label: '左中' },
    { value: 'middle-center', label: '中间' },
    { value: 'middle-right', label: '右中' },
    { value: 'bottom-left', label: '左下角' },
    { value: 'bottom-center', label: '下中' },
    { value: 'bottom-right', label: '右下角' }
  ];
}