import { CanvasContext } from '../types/contextType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 调整图像饱和度
 * @param canvasContext Canvas上下文
 * @param saturation 饱和度值，范围-50到50，默认0为原始饱和度（调整范围更温和）
 */
export function adjustSaturation(canvasContext: CanvasContext, saturation: number): void {
  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return;
  }

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  const undoRedoStore = useUndoRedoStore();
  
  try {
    // 获取图像数据
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // 计算饱和度调整因子
    // 当saturation为50时，factor为1.5（饱和度增加50%）
    // 当saturation为-50时，factor为0.5（饱和度减少50%）
    const factor = 1 + saturation / 200;
    
    // 遍历像素并调整饱和度
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // 计算灰度值（亮度）
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      
      // 应用饱和度调整
      data[i] = Math.min(255, Math.max(0, gray + factor * (r - gray)));       // R
      data[i + 1] = Math.min(255, Math.max(0, gray + factor * (g - gray))); // G
      data[i + 2] = Math.min(255, Math.max(0, gray + factor * (b - gray))); // B
    }
    
    // 将调整后的数据放回画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log(`Saturation adjusted to ${saturation}`);
  } catch (error) {
    console.error('Failed to adjust saturation:', error);
  }
}

/**
 * 应用饱和度调整到像素数组
 * 这个函数可以被其他模块复用
 */
export function applySaturationToPixels(pixels: Uint8ClampedArray, saturation: number): void {
  // 使用更温和的调整因子（范围缩小为-50% 到 50%）
  const factor = 1 + saturation / 200;
  
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    
    // 计算灰度值
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    
    // 应用饱和度调整
    pixels[i] = Math.min(255, Math.max(0, gray + factor * (r - gray)));
    pixels[i + 1] = Math.min(255, Math.max(0, gray + factor * (g - gray)));
    pixels[i + 2] = Math.min(255, Math.max(0, gray + factor * (b - gray)));
  }
}