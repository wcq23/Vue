import { CanvasContext } from '../types/contextType';
import { HSL } from '../types/HSLType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 调整图像HSL值
 * @param canvasContext Canvas上下文
 * @param hsl HSL调整参数
 */
export function adjustHSL(canvasContext: CanvasContext, hsl: HSL): void {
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
    
    // 遍历像素并调整HSL
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      
      // RGB转HSL
      const hslValues = rgbToHsl(r, g, b);
      
      // 应用调整
      let newH = hslValues.h + hsl.hue / 360;
      if (newH < 0) newH += 1;
      if (newH > 1) newH -= 1;
      
      const newS = Math.min(1, Math.max(0, hslValues.s * (1 + hsl.saturation / 100)));
      const newL = Math.min(1, Math.max(0, hslValues.l * (1 + hsl.lightness / 100)));
      
      // HSL转RGB
      const rgbValues = hslToRgb(newH, newS, newL);
      
      // 更新像素值
      data[i] = Math.round(rgbValues.r * 255);
      data[i + 1] = Math.round(rgbValues.g * 255);
      data[i + 2] = Math.round(rgbValues.b * 255);
    }
    
    // 将调整后的数据放回画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log('HSL adjusted successfully');
  } catch (error) {
    console.error('Failed to adjust HSL:', error);
  }
}

/**
 * 调整色相
 */
export function adjustHue(canvasContext: CanvasContext, hue: number): void {
  adjustHSL(canvasContext, { hue, saturation: 0, lightness: 0 });
}

/**
 * 调整亮度（通过HSL）
 */
export function adjustLightness(canvasContext: CanvasContext, lightness: number): void {
  adjustHSL(canvasContext, { hue: 0, saturation: 0, lightness });
}

/**
 * RGB转HSL
 */
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h, s, l };
}

/**
 * HSL转RGB
 */
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  let r, g, b;

  if (s === 0) {
    r = g = b = l; // 灰度
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return { r, g, b };
}