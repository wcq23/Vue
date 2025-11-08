import { CanvasContext } from '../../types/contextType';

/**
 * 将Canvas内容保存为图像文件
 */
export function saveImage(canvasContext: CanvasContext, format: 'png' | 'jpeg' | 'webp' = 'png', quality: number = 0.9): void {
  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return;
  }

  const canvas = canvasContext.getCanvas().value!;
  
  try {
    // 创建下载链接
    const link = document.createElement('a');
    
    // 设置文件名 - 使用标准图像扩展名
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `edited-image-${timestamp}.${format}`;
    
    // 设置下载属性
    link.download = filename;
    
    // 根据格式生成图像URL
    if (format === 'jpeg') {
      link.href = canvas.toDataURL('image/jpeg', quality);
    } else if (format === 'webp') {
      link.href = canvas.toDataURL('image/webp', quality);
    } else {
      // 默认使用PNG
      link.href = canvas.toDataURL('image/png');
    }
    
    // 触发下载
    document.body.appendChild(link);
    link.click();
    
    // 清理
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    }, 100);
    
    console.log(`Image saved as ${filename}`);
  } catch (error) {
    console.error('Failed to save image:', error);
  }
}

/**
 * 生成图像数据URL
 */
export function generateImageDataURL(canvasContext: CanvasContext, format: 'png' | 'jpeg' | 'webp' = 'png', quality: number = 0.9): string | null {
  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return null;
  }

  const canvas = canvasContext.getCanvas().value!;
  
  try {
    if (format === 'jpeg') {
      return canvas.toDataURL('image/jpeg', quality);
    } else if (format === 'webp') {
      return canvas.toDataURL('image/webp', quality);
    } else {
      return canvas.toDataURL('image/png');
    }
  } catch (error) {
    console.error('Failed to generate data URL:', error);
    return null;
  }
}

/**
 * 创建并返回Canvas的图像Blob
 */
export function getCanvasBlob(canvasContext: CanvasContext, format: 'png' | 'jpeg' | 'webp' = 'png', quality: number = 0.9): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (!canvasContext.isValid()) {
      resolve(null);
      return;
    }

    const canvas = canvasContext.getCanvas().value!;
    
    canvas.toBlob(
      (blob) => {
        resolve(blob);
      },
      `image/${format}`,
      quality
    );
  });
}