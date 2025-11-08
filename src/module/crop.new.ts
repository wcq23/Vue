import { CanvasContext } from '../types/contextType';
import { CropArea } from '../types/cropAreaType';

/**
 * 裁剪图像
 * @param canvasContext Canvas上下文对象
 * @param cropArea 裁剪区域（基于显示坐标）
 * @returns boolean 裁剪是否成功
 */
export async function cropImage(canvasContext: CanvasContext, cropArea: CropArea): Promise<boolean> {
  try {
    // 验证 CanvasContext
    if (!canvasContext?.isValid()) {
      console.error('裁剪失败: Canvas context 无效');
      return false;
    }

    const canvas = canvasContext.getCanvas().value;
    const ctx = canvasContext.getContext().value;

    if (!canvas || !ctx) {
      console.error('裁剪失败: 无法获取 canvas 或 context');
      return false;
    }

    // 获取画布的实际显示尺寸
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    // 将显示坐标转换为画布实际坐标
    const actualCropArea = {
      x: Math.round(cropArea.x * scaleX),
      y: Math.round(cropArea.y * scaleY),
      width: Math.round(cropArea.width * scaleX),
      height: Math.round(cropArea.height * scaleY)
    };

    console.log('实际裁剪区域:', actualCropArea);

    // 验证实际裁剪区域
    if (actualCropArea.width < 1 || actualCropArea.height < 1) {
      console.error('裁剪失败: 裁剪区域太小');
      return false;
    }

    if (actualCropArea.x < 0 || actualCropArea.y < 0 ||
        actualCropArea.x + actualCropArea.width > canvas.width ||
        actualCropArea.y + actualCropArea.height > canvas.height) {
      console.error('裁剪失败: 裁剪区域超出画布范围');
      return false;
    }

    // 创建临时画布存储裁剪区域
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');

    if (!tempCtx) {
      console.error('裁剪失败: 无法创建临时画布');
      return false;
    }

    // 设置临时画布尺寸为裁剪区域大小
    tempCanvas.width = actualCropArea.width;
    tempCanvas.height = actualCropArea.height;

    // 复制裁剪区域到临时画布
    tempCtx.drawImage(
      canvas,
      actualCropArea.x,
      actualCropArea.y,
      actualCropArea.width,
      actualCropArea.height,
      0,
      0,
      actualCropArea.width,
      actualCropArea.height
    );

    // 保存临时画布的图像数据
    const imageData = tempCtx.getImageData(0, 0, actualCropArea.width, actualCropArea.height);

    // 调整原画布尺寸
    canvas.width = actualCropArea.width;
    canvas.height = actualCropArea.height;

    // 调整显示尺寸
    const displayWidth = actualCropArea.width / scaleX;
    const displayHeight = actualCropArea.height / scaleY;
    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;

    // 将裁剪后的图像绘制到调整大小后的画布上
    ctx.putImageData(imageData, 0, 0);

    console.log('裁剪成功完成');
    return true;
  } catch (error) {
    console.error('裁剪过程出错:', error);
    return false;
  }
}

/**
 * 限制值在指定范围内
 */
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * 计算实际裁剪区域
 */
export function calculateCropArea(x: number, y: number, startX: number, startY: number, canvasWidth: number, canvasHeight: number): CropArea {
  // 确保坐标在画布范围内
  const clampedX = clamp(x, 0, canvasWidth);
  const clampedY = clamp(y, 0, canvasHeight);
  const clampedStartX = clamp(startX, 0, canvasWidth);
  const clampedStartY = clamp(startY, 0, canvasHeight);

  // 计算位置和尺寸
  let cropX = Math.min(clampedX, clampedStartX);
  let cropY = Math.min(clampedY, clampedStartY);
  let cropWidth = Math.abs(clampedX - clampedStartX);
  let cropHeight = Math.abs(clampedY - clampedStartY);

  // 确保至少有1像素的大小
  cropWidth = Math.max(1, cropWidth);
  cropHeight = Math.max(1, cropHeight);

  return {
    x: cropX,
    y: cropY,
    width: cropWidth,
    height: cropHeight
  };
}

/**
 * 创建裁剪选择框样式
 */
export function createCropSelectionStyle(dark = false) {
  return {
    border: `2px dashed ${dark ? '#ffffff' : '#4285f4'}`,
    backgroundColor: 'rgba(66, 133, 244, 0.2)',
    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
    position: 'absolute',
    zIndex: 1000,
    pointerEvents: 'none',
    cursor: 'move'
  };
}

/**
 * 创建裁剪控制点样式
 */
export function createCropHandleStyle() {
  return {
    width: '10px',
    height: '10px',
    backgroundColor: '#ffffff',
    border: '2px solid #4285f4',
    position: 'absolute',
    zIndex: 1001,
    pointerEvents: 'all'
  };
}