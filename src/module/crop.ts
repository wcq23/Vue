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
    
    // 获取当前DPI缩放比例
    const dpr = window.devicePixelRatio || 1;
    
    // 验证裁剪区域，确保它在画布实际像素范围内
    const validCropArea = validateCropArea(cropArea, canvas.width, canvas.height);
    
    if (!validCropArea) {
      console.error('裁剪失败: 无效的裁剪区域');
      return false;
    }
    
    console.log('执行裁剪，有效区域:', validCropArea);
    
    // 创建临时画布用于存储裁剪后的图像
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
    
    // 清除原画布的变换和样式
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
    // 更新原画布的尺寸
    canvas.width = validCropArea.width;
    canvas.height = validCropArea.height;
    
    // 更新canvas的CSS显示尺寸
    canvas.style.width = `${validCropArea.width / dpr}px`;
    canvas.style.height = `${validCropArea.height / dpr}px`;
    
    // 重新应用DPI缩放
    ctx.scale(dpr, dpr);
    
    // 将裁剪后的图像绘制到原画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存历史状态
    try {
      const { useUndoRedoStore } = await import('../store/undoRedoStore');
      const undoRedoStore = useUndoRedoStore();
      undoRedoStore.saveCanvasState(canvas, ctx);
    } catch (storeError) {
      console.warn('保存历史状态失败:', storeError);
      // 不影响裁剪功能，继续执行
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
 * @param cropArea 用户选择的裁剪区域
 * @param canvasWidth 画布宽度（实际像素）
 * @param canvasHeight 画布高度（实际像素）
 * @returns 有效的裁剪区域对象
 */
export function validateCropArea(cropArea: CropArea, canvasWidth: number, canvasHeight: number): CropArea {
  console.log('验证裁剪区域:', { cropArea, canvasWidth, canvasHeight });

  // 检查canvas尺寸是否有效
  if (typeof canvasWidth !== 'number' || typeof canvasHeight !== 'number' || 
      canvasWidth <= 0 || canvasHeight <= 0) {
    console.error('裁剪区域验证失败: 画布尺寸无效');
    return { x: 0, y: 0, width: 100, height: 100 };
  }

  // 确保裁剪区域参数有效
  if (!cropArea || 
      typeof cropArea.x !== 'number' || 
      typeof cropArea.y !== 'number' || 
      typeof cropArea.width !== 'number' || 
      typeof cropArea.height !== 'number') {
    console.error('裁剪区域验证失败: 参数类型无效');
    return { x: 0, y: 0, width: 100, height: 100 };
  }

  // 获取DPI缩放比例
  const dpr = window.devicePixelRatio || 1;

  // 计算实际裁剪区域，考虑DPI缩放
  let x = Math.max(0, Math.round(cropArea.x));
  let y = Math.max(0, Math.round(cropArea.y));
  
  // 处理负值宽度和高度的情况，并确保尺寸为正数
  let width = Math.abs(Math.round(cropArea.width));
  let height = Math.abs(Math.round(cropArea.height));
  
  if (cropArea.width < 0) {
    x = Math.max(0, x - width + 1);
  }
  if (cropArea.height < 0) {
    y = Math.max(0, y - height + 1);
  }
  
  // 确保至少有1x1的尺寸
  width = Math.max(1, Math.floor(width));
  height = Math.max(1, Math.floor(height));
  
  // 确保不超出画布边界
  width = Math.min(width, canvasWidth - x);
  height = Math.min(height, canvasHeight - y);
  
  // 如果区域无效，返回画布中心的一个合理区域
  if (x >= canvasWidth || y >= canvasHeight || width <= 0 || height <= 0) {
    console.warn('裁剪区域超出画布边界，使用默认区域');
    // 使用画布尺寸的一半作为默认裁剪区域
    width = Math.min(Math.floor(canvasWidth * 0.5), canvasWidth);
    height = Math.min(Math.floor(canvasHeight * 0.5), canvasHeight);
    x = Math.floor((canvasWidth - width) / 2);
    y = Math.floor((canvasHeight - height) / 2);
  }

  return { x, y, width, height };
}

/**
 * 获取默认裁剪区域（整个画布）
 */
export function getDefaultCropArea(canvasWidth: number, canvasHeight: number): CropArea {
  return {
    x: 0,
    y: 0,
    width: canvasWidth,
    height: canvasHeight
  };
}

/**
 * 创建裁剪选择框的样式设置
 */
export function createCropSelectionStyle() {
  return {
    border: '2px dashed #4285f4',
    backgroundColor: 'rgba(66, 133, 244, 0.2)',
    cursor: 'move',
    position: 'absolute',
    zIndex: 1000,
    boxSizing: 'border-box'
  };
}

/**
 * 创建裁剪控制点的样式设置
 */
export function createCropHandleStyle() {
  return {
    width: '10px',
    height: '10px',
    backgroundColor: '#fff',
    border: '2px solid #4285f4',
    position: 'absolute',
    zIndex: 1001,
    boxSizing: 'border-box'
  };
}