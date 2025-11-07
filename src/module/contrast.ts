import { CanvasContext } from '../types/contextType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 调整图像对比度
 * @param canvasContext Canvas上下文
 * @param contrast 对比度值，范围-100到100，默认0为原始对比度
 */
export function adjustContrast(canvasContext: CanvasContext, contrast: number): void {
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
    
    // 计算对比度调整因子
    // 当contrast为100时，factor为2.0（对比度翻倍）
    // 当contrast为-100时，factor为0.0（灰度图）
    const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
    
    // 遍历像素并调整对比度
    for (let i = 0; i < data.length; i += 4) {
      // 应用对比度公式：output = factor * (input - 128) + 128
      data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128));       // R
      data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128)); // G
      data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128)); // B
      // A通道保持不变
    }
    
    // 将调整后的数据放回画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log(`Contrast adjusted to ${contrast}`);
  } catch (error) {
    console.error('Failed to adjust contrast:', error);
  }
}

/**
 * 应用对比度调整到像素数组
 * 这个函数可以被其他模块复用
 */
export function applyContrastToPixels(pixels: Uint8ClampedArray, contrast: number): void {
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
  
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = Math.min(255, Math.max(0, factor * (pixels[i] - 128) + 128));
    pixels[i + 1] = Math.min(255, Math.max(0, factor * (pixels[i + 1] - 128) + 128));
    pixels[i + 2] = Math.min(255, Math.max(0, factor * (pixels[i + 2] - 128) + 128));
  }
}