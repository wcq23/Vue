import { CanvasContext } from '../types/contextType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 调整图像亮度
 * @param canvasContext Canvas上下文
 * @param brightness 亮度值，范围30-70，默认50为原始亮度（调整范围更温和）
 */
export function adjustBrightness(canvasContext: CanvasContext, brightness: number): void {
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
    
    // 计算亮度调整因子（范围缩小为-40% 到 40%，效果更温和）
    const factor = (brightness - 50) / 125;
    
    // 遍历像素并调整亮度
    for (let i = 0; i < data.length; i += 4) {
      // 调整RGB值（使用更温和的调整幅度）
      data[i] = Math.min(255, Math.max(0, data[i] + factor * 255));     // R
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + factor * 255)); // G
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + factor * 255)); // B
      // A通道保持不变
    }
    
    // 将调整后的数据放回画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log(`Brightness adjusted to ${brightness}`);
  } catch (error) {
    console.error('Failed to adjust brightness:', error);
  }
}

/**
 * 应用亮度调整到像素数组
 * 这个函数可以被其他模块复用
 */
export function applyBrightnessToPixels(pixels: Uint8ClampedArray, brightness: number): void {
  // 使用更温和的调整因子（范围缩小为-40% 到 40%）
  const factor = (brightness - 50) / 125;
  
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = Math.min(255, Math.max(0, pixels[i] + factor * 255));
    pixels[i + 1] = Math.min(255, Math.max(0, pixels[i + 1] + factor * 255));
    pixels[i + 2] = Math.min(255, Math.max(0, pixels[i + 2] + factor * 255));
  }
}