import { CanvasContext } from '../types/contextType';
import { WatermarkOptions } from '../types/watermarkType';

/**
 * 添加水印到画布
 * @param canvasContext Canvas上下文对象
 * @param watermarkOptions 水印选项
 * @returns Promise<boolean> 添加水印是否成功
 */
export function addWatermark(canvasContext: CanvasContext, watermarkOptions: WatermarkOptions): Promise<boolean> {
  return new Promise(async (resolve) => {
    try {
      // 验证CanvasContext
      if (!canvasContext || typeof canvasContext.isValid !== 'function' || !canvasContext.isValid()) {
        console.error('添加水印失败: CanvasContext无效或未初始化');
        resolve(false);
        return;
      }
      
      // 获取canvas和context
      const canvasRef = canvasContext.getCanvas();
      const ctxRef = canvasContext.getContext();
      
      if (!canvasRef || !ctxRef || !canvasRef.value || !ctxRef.value) {
        console.error('添加水印失败: 无法获取有效的canvas或context对象');
        resolve(false);
        return;
      }
      
      const canvas = canvasRef.value;
      const ctx = ctxRef.value;
      
      // 验证水印选项
      const validOptions = validateWatermarkOptions(watermarkOptions);
      
      if (!validOptions) {
        console.error('添加水印失败: 无效的水印选项');
        resolve(false);
        return;
      }
      
      // 保存当前画布状态（使用延迟导入避免初始化顺序问题）
      await saveCanvasState(canvas, ctx);
      
      // 根据水印类型添加水印
      if (validOptions.type === 'text') {
        const success = addTextWatermark(ctx, canvas.width, canvas.height, validOptions);
        resolve(success);
      } else if (validOptions.type === 'image') {
        const success = await addImageWatermark(ctx, canvas.width, canvas.height, validOptions);
        resolve(success);
      } else {
        resolve(false);
      }
    } catch (error) {
      console.error('添加水印函数执行异常:', error);
      resolve(false);
    }
  });
}

/**
 * 验证水印选项
 * @param options 水印选项
 * @returns 有效的水印选项对象，如果无效则返回null
 */
export function validateWatermarkOptions(options: WatermarkOptions): WatermarkOptions | null {
  // 确保选项对象存在
  if (!options || typeof options !== 'object') {
    console.error('水印选项验证失败: 选项对象无效');
    return null;
  }

  // 确保水印类型有效
  if (!options.type || (options.type !== 'text' && options.type !== 'image')) {
    options.type = 'text'; // 默认使用文本水印
  }

  // 确保位置有效
  const validPositions = ['top-left', 'top-center', 'top-right', 
                         'middle-left', 'middle-center', 'middle-right', 
                         'bottom-left', 'bottom-center', 'bottom-right'];
  
  if (!validPositions.includes(options.position)) {
    console.warn('水印选项验证警告: 无效的位置值，使用默认值');
    options.position = 'bottom-right';
  }

  // 确保透明度有效 (0-100)
  if (typeof options.opacity !== 'number') {
    options.opacity = 50;
  }
  options.opacity = Math.max(0, Math.min(100, options.opacity));

  // 确保字体大小有效
  if (typeof options.fontSize !== 'number') {
    options.fontSize = 24;
  }
  options.fontSize = Math.max(10, Math.min(200, options.fontSize));

  // 对于文本水印，确保文本有效
  if (options.type === 'text') {
    if (!options.text || typeof options.text !== 'string') {
      console.error('水印选项验证失败: 文本水印必须提供文本');
      return null;
    }
    
    // 设置默认字体
    options.font = options.font || 'Arial';
    
    // 确保旋转角度有效
    const rotate = typeof options.rotate === 'number' ? options.rotate : 0;
    options.rotate = rotate;
    
    // 设置默认颜色
    options.color = options.color || '#000000';
  }
  
  // 对于图片水印，确保图片URL有效
  else if (options.type === 'image') {
    if (!options.imageUrl || typeof options.imageUrl !== 'string') {
      console.error('水印选项验证失败: 图片水印必须提供图片URL');
      return null;
    }
  }

  return options;
}

/**
 * 计算水印在画布上的位置
 */
export function calculateWatermarkPosition(
  canvasWidth: number,
  canvasHeight: number,
  watermarkWidth: number,
  watermarkHeight: number,
  position: string,
  margin: number = 20
): { x: number; y: number } {
  console.log('计算水印位置:', {
    canvasWidth,
    canvasHeight,
    watermarkWidth,
    watermarkHeight,
    position,
    margin
  });

  const marginX = margin;
  const marginY = margin;
  
  let x = 0;
  let y = 0;
  
  // 根据位置计算坐标
  switch (position) {
    case 'top-left':
      x = marginX;
      y = marginY;
      break;
    case 'top-center':
      x = (canvasWidth - watermarkWidth) / 2;
      y = marginY;
      break;
    case 'top-right':
      x = canvasWidth - watermarkWidth - marginX;
      y = marginY;
      break;
    case 'middle-left':
      x = marginX;
      y = (canvasHeight - watermarkHeight) / 2;
      break;
    case 'middle-center':
    case 'center':
      x = (canvasWidth - watermarkWidth) / 2;
      y = (canvasHeight - watermarkHeight) / 2;
      break;
    case 'middle-right':
      x = canvasWidth - watermarkWidth - marginX;
      y = (canvasHeight - watermarkHeight) / 2;
      break;
    case 'bottom-left':
      x = marginX;
      y = canvasHeight - watermarkHeight - marginY;
      break;
    case 'bottom-center':
      x = (canvasWidth - watermarkWidth) / 2;
      y = canvasHeight - watermarkHeight - marginY;
      break;
    case 'bottom-right':
      x = canvasWidth - watermarkWidth - marginX;
      y = canvasHeight - watermarkHeight - marginY;
      break;
    default:
      // 默认使用右下角
      x = canvasWidth - watermarkWidth - marginX;
      y = canvasHeight - watermarkHeight - marginY;
  }
  
  // 确保水印不会超出画布边界
  x = Math.max(marginX, Math.min(canvasWidth - watermarkWidth - marginX, x));
  y = Math.max(marginY, Math.min(canvasHeight - watermarkHeight - marginY, y));

  console.log('计算得到的位置:', { x, y });
  return { x, y };
  
  return { x, y };
}

/**
 * 保存画布状态以支持撤销操作
 */
async function saveCanvasState(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): Promise<void> {
  try {
    // 使用延迟导入避免初始化顺序问题
    const { useUndoRedoStore } = await import('../store/undoRedoStore');
    const undoRedoStore = useUndoRedoStore();
    
    if (undoRedoStore && typeof undoRedoStore.saveCanvasState === 'function') {
      undoRedoStore.saveCanvasState(canvas, ctx);
      console.log('画布状态保存成功');
    } else {
      console.warn('撤销重做store不可用，跳过状态保存');
    }
  } catch (error) {
    console.error('保存画布状态失败:', error);
    // 继续执行，不影响水印功能
  }
}

/**
 * 添加文本水印
 */
function addTextWatermark(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  options: WatermarkOptions
): boolean {
  try {
    if (!ctx || !options || options.type !== 'text') {
      console.error('添加文本水印失败: 参数无效');
      return false;
    }
    
    const text = options.text || 'Watermark';
    const fontSize = options.fontSize || 24;
    const font = `${fontSize}px ${options.font || 'Arial'}`;
    const color = options.color || '#000000';
    const rotate = typeof options.rotate === 'number' ? options.rotate : 0;
    const opacity = (options.opacity || 50) / 100;
    
    console.log('添加文本水印:', { text, font, color, rotate, opacity });
    
    // 保存当前上下文状态
    ctx.save();
    
    // 设置字体样式
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    ctx.textBaseline = 'top';
    
    // 计算文本尺寸
    const textMetrics = ctx.measureText(text);
    const textWidth = textMetrics.width;
    const textHeight = fontSize;
    
  // 计算位置
  const position = calculateWatermarkPosition(
    canvasWidth,
    canvasHeight,
    textWidth,
    textHeight,
    options.position || 'bottom-right',
    20 // 添加固定的边距
  );    // 处理旋转
    if (rotate !== 0) {
      ctx.translate(position.x + textWidth / 2, position.y + textHeight / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.fillText(text, -textWidth / 2, -textHeight / 2);
    } else {
      ctx.fillText(text, position.x, position.y);
    }
    
    // 恢复上下文状态
    ctx.restore();
    
    console.log('文本水印添加成功');
    return true;
  } catch (error) {
    console.error('添加文本水印异常:', error);
    return false;
  }
}

/**
 * 添加图片水印
 */
function addImageWatermark(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  options: WatermarkOptions
): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      if (!ctx || !options || options.type !== 'image' || !options.imageUrl) {
        console.error('添加图片水印失败: 参数无效');
        resolve(false);
        return;
      }
      
      console.log('添加图片水印:', { url: options.imageUrl, fontSize: options.fontSize });
      
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        try {
          // 保存当前上下文状态
          ctx.save();
          
          // 应用透明度
          ctx.globalAlpha = options.opacity || 0.5;
          
          // 计算水印尺寸
          let watermarkWidth = options.fontSize || 100;
          let watermarkHeight = (img.height / img.width) * watermarkWidth;
          
          // 确保水印不会过大
          const maxWidth = canvasWidth * 0.3;
          const maxHeight = canvasHeight * 0.3;
          
          if (watermarkWidth > maxWidth) {
            watermarkWidth = maxWidth;
            watermarkHeight = (img.height / img.width) * watermarkWidth;
          }
          
          if (watermarkHeight > maxHeight) {
            watermarkHeight = maxHeight;
            watermarkWidth = (img.width / img.height) * watermarkHeight;
          }
          
          // 计算位置
          const position = calculateWatermarkPosition(
            canvasWidth,
            canvasHeight,
            watermarkWidth,
            watermarkHeight,
            options.position || 'bottom-right'
          );
          
          // 处理旋转
          if (typeof options.rotate === 'number' && options.rotate !== 0) {
            ctx.translate(position.x + watermarkWidth / 2, position.y + watermarkHeight / 2);
            ctx.rotate((options.rotate * Math.PI) / 180);
            ctx.drawImage(
              img,
              -watermarkWidth / 2,
              -watermarkHeight / 2,
              watermarkWidth,
              watermarkHeight
            );
          } else {
            ctx.drawImage(
              img,
              position.x,
              position.y,
              watermarkWidth,
              watermarkHeight
            );
          }
          
          // 恢复上下文状态
          ctx.restore();
          
          console.log('图片水印添加成功');
          resolve(true);
        } catch (error) {
          console.error('绘制图片水印异常:', error);
          resolve(false);
        }
      };
      
      img.onerror = () => {
        console.error('加载水印图片失败:', options.imageUrl);
        resolve(false);
      };
      
      img.src = options.imageUrl;
    } catch (error) {
      console.error('添加图片水印异常:', error);
      resolve(false);
    }
  });
}

/**
 * 获取默认水印选项
 */
export function getDefaultWatermarkOptions(): WatermarkOptions {
  return {
    type: 'text',
    text: 'Watermark',
    fontSize: 30,
    color: 'rgba(0, 0, 0, 0.5)',
    opacity: 50,
    position: 'bottom-right',
    font: 'Arial',
    rotate: 0
  };
}

/**
 * 获取可用的水印位置选项
 */
export function getWatermarkPositionOptions(): Array<{ value: string; label: string }> {
  return [
    { value: 'top-left', label: '左上角' },
    { value: 'top-right', label: '右上角' },
    { value: 'bottom-left', label: '左下角' },
    { value: 'bottom-right', label: '右下角' },
    { value: 'center', label: '居中' }
  ];
}