import { CanvasContext } from '../types/contextType';
import { BeautifyParams } from '../types/beautifyType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 应用美颜效果到图像
 * @param canvasContext Canvas上下文
 * @param params 美颜参数
 */
export function applyBeautify(canvasContext: CanvasContext, params: BeautifyParams): void {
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
    
    // 克隆原始数据用于后续处理
    const originalData = new Uint8ClampedArray(data);
    
    // 应用磨皮效果
    if (params.smoothStrength > 0) {
      applySmoothing(data, canvas.width, canvas.height, params.smoothStrength);
    }
    
    // 应用亮度调整
    applyBrightnessAdjustment(data, params.brightness);
    
    // 应用对比度调整
    applyContrastAdjustment(data, params.contrast);
    
    // 应用肤色调整（仅对肤色区域）
    if (params.skinTone !== 0) {
      enhanceSkinTone(data, originalData, canvas.width, canvas.height, params.skinTone);
    }
    
    // 将处理后的数据放回画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log('Beautification applied successfully');
  } catch (error) {
    console.error('Failed to apply beautification:', error);
  }
}

/**
 * 应用磨皮效果
 */
function applySmoothing(data: Uint8ClampedArray, width: number, height: number, strength: number): void {
  // 创建临时数组存储结果
  const tempData = new Uint8ClampedArray(data);
  
  // 计算磨皮强度因子 (0-1 范围)
  const factor = strength / 100;
  
  // 磨皮半径（基于强度动态调整）
  const radius = Math.max(1, Math.floor(factor * 5));
  
  // 简单的高斯模糊实现
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      
      let r = 0, g = 0, b = 0;
      let count = 0;
      
      // 计算周边像素平均值
      for (let ky = -radius; ky <= radius; ky++) {
        for (let kx = -radius; kx <= radius; kx++) {
          const nx = x + kx;
          const ny = y + ky;
          
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const nidx = (ny * width + nx) * 4;
            r += data[nidx];
            g += data[nidx + 1];
            b += data[nidx + 2];
            count++;
          }
        }
      }
      
      // 应用平均值（根据强度混合原始值和模糊值）
      r = Math.floor(data[idx] * (1 - factor) + (r / count) * factor);
      g = Math.floor(data[idx + 1] * (1 - factor) + (g / count) * factor);
      b = Math.floor(data[idx + 2] * (1 - factor) + (b / count) * factor);
      
      tempData[idx] = Math.min(255, Math.max(0, r));
      tempData[idx + 1] = Math.min(255, Math.max(0, g));
      tempData[idx + 2] = Math.min(255, Math.max(0, b));
    }
  }
  
  // 将结果复制回原数组
  data.set(tempData);
}

/**
 * 应用亮度调整
 */
function applyBrightnessAdjustment(data: Uint8ClampedArray, brightness: number): void {
  const factor = brightness / 100 * 255;
  
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.max(0, data[i] + factor));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + factor));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + factor));
  }
}

/**
 * 应用对比度调整
 */
function applyContrastAdjustment(data: Uint8ClampedArray, contrast: number): void {
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
  
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128));
    data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128));
    data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128));
  }
}

/**
 * 增强肤色
 */
function enhanceSkinTone(
  data: Uint8ClampedArray,
  originalData: Uint8ClampedArray,
  width: number,
  height: number,
  tone: number
): void {
  for (let i = 0; i < data.length; i += 4) {
    const r = originalData[i];
    const g = originalData[i + 1];
    const b = originalData[i + 2];
    
    // 检测肤色区域 (简单的肤色检测算法)
    if (isSkinColor(r, g, b)) {
      // 根据tone调整肤色
      // tone > 0 增加红色调 (美白/红润)
      // tone < 0 增加黄色调 (小麦色)
      if (tone > 0) {
        data[i] = Math.min(255, r + Math.floor(tone * 0.8));
        data[i + 1] = Math.min(255, g + Math.floor(tone * 0.3));
      } else {
        data[i + 1] = Math.min(255, g + Math.floor(Math.abs(tone) * 0.5));
        data[i + 2] = Math.max(0, b - Math.floor(Math.abs(tone) * 0.3));
      }
    }
  }
}

/**
 * 检测像素是否为肤色
 */
function isSkinColor(r: number, g: number, b: number): boolean {
  // 简单的肤色检测算法
  // 基于RGB颜色空间的规则
  const isRedMoreThanGreen = r > g;
  const isGreenMoreThanBlue = g > b;
  const isRedMuchMoreThanBlue = r > b * 1.3;
  const isHighSaturation = (r - g) > 15 || (g - b) > 15;
  const isNotTooDark = (r + g + b) > 180;
  
  return isRedMoreThanGreen && isGreenMoreThanBlue && isRedMuchMoreThanBlue && 
         isHighSaturation && isNotTooDark;
}

/**
 * 获取默认美颜参数
 */
export function getDefaultBeautifyParams(): BeautifyParams {
  return {
    smoothStrength: 0,
    brightness: 0,
    contrast: 0,
    skinTone: 0
  };
}