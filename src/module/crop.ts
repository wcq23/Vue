import { CanvasContext } from '../types/contextType';
import { CropArea } from '../types/cropAreaType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 裁剪图像到指定区域
 * @param canvasContext Canvas上下文
 * @param cropArea 裁剪区域参数
 */
export function cropImage(canvasContext: CanvasContext, cropArea: CropArea): void {
  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return;
  }

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  const undoRedoStore = useUndoRedoStore();
  
  try {
    // 确保裁剪区域有效
    const validCropArea = validateCropArea(cropArea, canvas.width, canvas.height);
    
    if (!validCropArea) {
      console.error('Invalid crop area');
      return;
    }
    
    // 获取裁剪区域的图像数据
    const imageData = ctx.getImageData(
      cropArea.x,
      cropArea.y,
      cropArea.width,
      cropArea.height
    );
    
    // 创建临时画布存储裁剪前的完整图像（用于撤销）
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d')!;
    tempCtx.drawImage(canvas, 0, 0);
    
    // 调整画布大小并绘制裁剪后的图像
    canvas.width = cropArea.width;
    canvas.height = cropArea.height;
    ctx.putImageData(imageData, 0, 0);
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log(`Image cropped to ${cropArea.width}x${cropArea.height} at position (${cropArea.x}, ${cropArea.y})`);
  } catch (error) {
    console.error('Failed to crop image:', error);
  }
}

/**
 * 验证裁剪区域是否有效
 */
function validateCropArea(cropArea: CropArea, canvasWidth: number, canvasHeight: number): boolean {
  // 检查裁剪区域的有效性
  if (cropArea.x < 0 || cropArea.y < 0) return false;
  if (cropArea.width <= 0 || cropArea.height <= 0) return false;
  if (cropArea.x + cropArea.width > canvasWidth) return false;
  if (cropArea.y + cropArea.height > canvasHeight) return false;
  return true;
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
 * 这个函数可以在Vue组件中使用，用于绘制裁剪选择框
 */
export function createCropSelectionStyle() {
  return {
    border: '2px dashed #4285f4',
    backgroundColor: 'rgba(66, 133, 244, 0.2)',
    cursor: 'move',
    position: 'absolute',
    zIndex: 1000
  };
}

/**
 * 创建裁剪控制点的样式设置
 * 这个函数可以在Vue组件中使用，用于绘制裁剪框的控制点
 */
export function createCropHandleStyle() {
  return {
    width: '10px',
    height: '10px',
    backgroundColor: '#fff',
    border: '2px solid #4285f4',
    position: 'absolute',
    zIndex: 1001
  };
}