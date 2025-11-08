import { CanvasContext } from '../types/contextType';
import { ToneMappingConfig, ToneMappingType, ToneMappingParams } from '../types/toneMappingConfigType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 应用色调映射效果到图像
 * @param canvasContext Canvas上下文
 * @param config 色调映射配置
 */
export function applyToneMapping(canvasContext: CanvasContext, config: ToneMappingConfig): void {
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
    
    // 根据色调映射类型应用不同的算法
    switch (config.type) {
      case ToneMappingType.REINHARD:
        applyReinhardToneMapping(data, config.params as any);
        break;
      case ToneMappingType.ACES:
        applyAcesToneMapping(data, config.params as any);
        break;
      case ToneMappingType.FILMIC:
        applyFilmicToneMapping(data, config.params as any);
        break;
      default:
        console.warn('Unknown tone mapping type');
        return;
    }
    
    // 将处理后的数据放回画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log(`Tone mapping (${ToneMappingType[config.type]}) applied successfully`);
  } catch (error) {
    console.error('Failed to apply tone mapping:', error);
  }
}

/**
 * 应用Reinhard色调映射算法
 */
function applyReinhardToneMapping(data: Uint8ClampedArray, params: { exposure: number; gamma: number }): void {
  const exposure = params.exposure || 1.0;
  const gamma = params.gamma || 2.2;
  
  for (let i = 0; i < data.length; i += 4) {
    // 将8位RGB转换为浮点数
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;
    
    // 应用曝光
    r *= exposure;
    g *= exposure;
    b *= exposure;
    
    // 应用Reinhard色调映射
    r = r / (1 + r);
    g = g / (1 + g);
    b = b / (1 + b);
    
    // 应用伽马校正
    r = Math.pow(r, 1 / gamma);
    g = Math.pow(g, 1 / gamma);
    b = Math.pow(b, 1 / gamma);
    
    // 转换回8位RGB
    data[i] = Math.min(255, Math.max(0, Math.round(r * 255)));
    data[i + 1] = Math.min(255, Math.max(0, Math.round(g * 255)));
    data[i + 2] = Math.min(255, Math.max(0, Math.round(b * 255)));
  }
}

/**
 * 应用ACES色调映射算法
 */
function applyAcesToneMapping(data: Uint8ClampedArray, params: { exposure: number }): void {
  const exposure = params.exposure || 1.0;
  
  for (let i = 0; i < data.length; i += 4) {
    // 将8位RGB转换为浮点数
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;
    
    // 应用曝光
    r *= exposure;
    g *= exposure;
    b *= exposure;
    
    // 应用ACES色调映射 (简化版本)
    // 这里使用的是近似的ACES曲线
    r = Math.max(0, (2.51 * r * r + 0.03 * r) / (2.57 * r * r + 0.59 * r + 0.14));
    g = Math.max(0, (2.51 * g * g + 0.03 * g) / (2.57 * g * g + 0.59 * g + 0.14));
    b = Math.max(0, (2.51 * b * b + 0.03 * b) / (2.57 * b * b + 0.59 * b + 0.14));
    
    // 转换回8位RGB
    data[i] = Math.min(255, Math.max(0, Math.round(r * 255)));
    data[i + 1] = Math.min(255, Math.max(0, Math.round(g * 255)));
    data[i + 2] = Math.min(255, Math.max(0, Math.round(b * 255)));
  }
}

/**
 * 应用Filmic色调映射算法
 */
function applyFilmicToneMapping(data: Uint8ClampedArray, params: { exposure: number; contrast: number }): void {
  const exposure = params.exposure || 1.0;
  const contrast = params.contrast || 1.0;
  
  for (let i = 0; i < data.length; i += 4) {
    // 将8位RGB转换为浮点数
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;
    
    // 应用曝光
    r *= exposure;
    g *= exposure;
    b *= exposure;
    
    // 应用Filmic色调映射 (简化版本)
    // 阴影部分提升
    const lift = 0.05;
    // 对比度调整
    const shadowSlope = 1.0 + contrast * 0.5;
    const highlightSlope = 1.0 - contrast * 0.3;
    
    r = r < 0.5 
      ? lift + shadowSlope * r * 2
      : lift + shadowSlope * 0.5 + highlightSlope * (r - 0.5) * 2;
    
    g = g < 0.5 
      ? lift + shadowSlope * g * 2
      : lift + shadowSlope * 0.5 + highlightSlope * (g - 0.5) * 2;
    
    b = b < 0.5 
      ? lift + shadowSlope * b * 2
      : lift + shadowSlope * 0.5 + highlightSlope * (b - 0.5) * 2;
    
    // 限制在有效范围内
    r = Math.min(1.0, Math.max(0, r));
    g = Math.min(1.0, Math.max(0, g));
    b = Math.min(1.0, Math.max(0, b));
    
    // 转换回8位RGB
    data[i] = Math.min(255, Math.max(0, Math.round(r * 255)));
    data[i + 1] = Math.min(255, Math.max(0, Math.round(g * 255)));
    data[i + 2] = Math.min(255, Math.max(0, Math.round(b * 255)));
  }
}

/**
 * 获取默认色调映射配置
 */
export function getDefaultToneMappingConfig(): ToneMappingConfig {
  return {
    type: ToneMappingType.REINHARD,
    params: {
      exposure: 1.0,
      gamma: 2.2
    }
  };
}

/**
 * 获取可用的色调映射类型选项
 */
export function getToneMappingTypeOptions(): Array<{ value: ToneMappingType; label: string }> {
  return [
    { value: ToneMappingType.REINHARD, label: 'Reinhard' },
    { value: ToneMappingType.ACES, label: 'ACES' },
    { value: ToneMappingType.FILMIC, label: 'Filmic' }
  ];
}