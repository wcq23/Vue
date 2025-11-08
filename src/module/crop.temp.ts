import { CanvasContext } from '../types/contextType';
import { CropArea } from '../types/cropAreaType';

/**
 * 裁剪图像
 * @param canvasContext Canvas上下文对象
 * @param cropArea 裁剪区域
 * @returns boolean 裁剪是否成功
 */
export async function cropImage(canvasContext: CanvasContext, cropArea: CropArea): Promise<boolean> {
  try {
    console.log('开始裁剪操作，输入参数:', { cropArea });

    // 验证CanvasContext
    if (!canvasContext || typeof canvasContext.isValid !== 'function' || !canvasContext.isValid()) {
      console.error('裁剪失败: CanvasContext无效或未初始化');
      return false;
    }
    
    // 获取canvas和context
    const canvasRef = canvasContext.getCanvas();
    const ctxRef = canvasContext.getContext();
    
    if (!canvasRef || !ctxRef || !canvasRef.value || !ctxRef.value) {
      console.error('裁剪失败: 无法获取有效的canvas或context对象');
      return false;
    }
    
    const canvas = canvasRef.value;
    const ctx = ctxRef.value;
    
    // 获取画布的实际显示尺寸
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    // 将输入的裁剪区域从显示坐标转换为实际画布坐标
    const scaledCropArea = {
      x: Math.round(cropArea.x * scaleX),
      y: Math.round(cropArea.y * scaleY),
      width: Math.round(cropArea.width * scaleX),
      height: Math.round(cropArea.height * scaleY)
    };
    
    console.log('转换后的裁剪区域:', { 
      scaledCropArea,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      displayWidth: rect.width,
      displayHeight: rect.height
    });
    
    // 验证裁剪区域
    const validCropArea = validateCropArea(scaledCropArea, canvas.width, canvas.height);
    
    if (!validCropArea) {
      console.error('裁剪失败: 无效的裁剪区域');
      return false;
    }
    
    // 创建临时画布
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = validCropArea.width;
    tempCanvas.height = validCropArea.height;
    
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) {
      console.error('裁剪失败: 无法创建临时画布的context');
      return false;
    }
    
    // 从原画布复制裁剪区域到临时画布
    tempCtx.drawImage(
      canvas,
      validCropArea.x,
      validCropArea.y,
      validCropArea.width,
      validCropArea.height,
      0,
      0,
      validCropArea.width,
      validCropArea.height
    );
    
    // 保存临时画布的图像数据
    const imageData = tempCtx.getImageData(0, 0, validCropArea.width, validCropArea.height);
    
    // 清除原画布的变换
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
    // 更新原画布尺寸
    canvas.width = validCropArea.width;
    canvas.height = validCropArea.height;
    
    // 更新显示尺寸，保持比例
    const aspectRatio = validCropArea.width / validCropArea.height;
    let displayWidth = rect.width;
    let displayHeight = rect.width / aspectRatio;
    
    if (displayHeight > rect.height) {
      displayHeight = rect.height;
      displayWidth = rect.height * aspectRatio;
    }
    
    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;
    
    // 应用DPI缩放
    ctx.scale(scaleX, scaleY);
    
    // 将裁剪后的图像绘制到原画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存历史状态
    try {
      const { useUndoRedoStore } = await import('../store/undoRedoStore');
      const undoRedoStore = useUndoRedoStore();
      undoRedoStore.saveCanvasState(canvas, ctx);
    } catch (storeError) {
      console.warn('保存历史状态失败:', storeError);
    }
    
    console.log('裁剪成功完成');
    return true;
  } catch (error) {
    console.error('裁剪函数执行异常:', error);
    return false;
  }
}

/**
 * 验证并获取有效的裁剪区域
 */
export function validateCropArea(cropArea: CropArea, canvasWidth: number, canvasHeight: number): CropArea {
  console.log('验证裁剪区域:', { cropArea, canvasWidth, canvasHeight });

  if (!cropArea || 
      typeof cropArea.x !== 'number' || 
      typeof cropArea.y !== 'number' || 
      typeof cropArea.width !== 'number' || 
      typeof cropArea.height !== 'number') {
    console.error('裁剪区域验证失败: 参数类型无效');
    return { x: 0, y: 0, width: Math.min(100, canvasWidth), height: Math.min(100, canvasHeight) };
  }

  let { x, y, width, height } = cropArea;

  // 确保坐标和尺寸是整数
  x = Math.round(x);
  y = Math.round(y);
  width = Math.round(width);
  height = Math.round(height);

  // 确保至少有1x1的尺寸
  width = Math.max(1, width);
  height = Math.max(1, height);

  // 确保不超出画布边界
  x = Math.max(0, Math.min(x, canvasWidth - 1));
  y = Math.max(0, Math.min(y, canvasHeight - 1));
  width = Math.min(width, canvasWidth - x);
  height = Math.min(height, canvasHeight - y);

  const validArea = { x, y, width, height };
  console.log('验证后的裁剪区域:', validArea);
  
  return validArea;
}