import { defineStore } from 'pinia';
import { AdjustmentToolType, DrawingToolType, EditToolType, OneClickActionToolType } from '../types/toolType';
import { WatermarkOptions } from '../types/watermarkType';
import { HSL } from '../types/HSLType';
import { CropArea } from '../types/cropAreaType';
import { CurveAdjustmentState } from '../types/curveType';
import { ToneMappingConfig, ToneMappingType } from '../types/toneMappingConfigType';
import { VarletStyle } from '../types/varletStyleType';

/**
 * 属性状态管理Store
 * 用于管理所有工具参数和UI状态
 */
export const usePropertyStore = defineStore('propertyStore', {
  state: () => ({
    // 工具相关状态
    selectedTool: DrawingToolType.Brush,
    selectedColor: '#000000',
    selectedParameter: 'Brush',
    selectVarletStyle: VarletStyle.md3Light as VarletStyle,
    selectedParameterList: [] as string[],
    
    // 绘图工具参数
    brushSize: 10,
    eraserSize: 10,
    
    // 图像调整参数
    brightness: 50,    // 0-100
    contrast: 0,       // -100 to 100
    saturation: 0,     // -100 to 100
    exposure: 0,       // -100 to 100
    rotation: 0,       // 0-360
    intensity: 1,      // 锐化强度
    smoothingRadius: 5,
    dehazeStrength: 0, // -100 to 100
    
    // HSL颜色调整
    hsl: {
      hue: 0,
      saturation: 0,
      lightness: 0,
    } as HSL,
    
    // 裁剪参数
    cropArea: {
      x: 0,
      y: 0,
      width: 1000,
      height: 1000,
    } as CropArea,
    
    // 光照效果参数
    lightX: 0,
    lightY: 0,
    lightStrength: 100,
    
    // 色温调整
    colorTemperature: 0, // -100 to 100
    
    // 水印参数
    watermarkOption: {
      text: 'watermark',
      fontSize: 20,
      color: '#000000',
      opacity: 0.5,
      position: { x: 100, y: 100 },
    } as WatermarkOptions,
    
    // 曲线调整
    curveAdjustment: {
      redCurve: [{ input: 0, output: 0 }, { input: 128, output: 128 }, { input: 255, output: 255 }],
      greenCurve: [{ input: 0, output: 0 }, { input: 128, output: 128 }, { input: 255, output: 255 }],
      blueCurve: [{ input: 0, output: 0 }, { input: 128, output: 128 }, { input: 255, output: 255 }],
    } as CurveAdjustmentState,
    
    // 色调映射
    toneMappingConfig: {
      type: ToneMappingType.Reinhard,
      params: {
        a: 0.18,
        maxLuminance: 1.0,
      },
    } as ToneMappingConfig,
    
    // 当前选中的通道
    selectedChannel: 'red' as 'red' | 'green' | 'blue',
    
    // 应用的效果
    appliedEffect: null as { type: OneClickActionToolType; id: number } | null,
    appliedAdjustment: null as { type: AdjustmentToolType; id: number } | null,
    appliedEditTool: null as { type: EditToolType; id: number } | null,
  }),
  
  actions: {
    // 参数选择管理
    setSelectedParameter(parameter: string) {
      const index = this.selectedParameterList.indexOf(parameter);
      if (index === -1) {
        this.selectedParameterList.push(parameter);
      } else {
        this.selectedParameterList.splice(index, 1);
      }
    },
    
    checkSelectedParameter(parameter: string): boolean {
      return this.selectedParameterList.includes(parameter);
    },
    
    // 工具更新
    updateTool(tool: DrawingToolType) {
      this.selectedTool = tool;
    },
    
    // 绘图参数更新
    updateColor(color: string) {
      this.selectedColor = color;
    },
    
    updateBrushSize(size: number) {
      this.brushSize = size;
    },
    
    updateEraserSize(size: number) {
      this.eraserSize = size;
    },
    
    // 图像调整参数更新
    adjustBrightness(value: number) {
      this.brightness = value;
    },
    
    adjustContrast(value: number) {
      this.contrast = value;
    },
    
    adjustSaturation(value: number) {
      this.saturation = value;
      this.hsl.saturation = value;
    },
    
    adjustExposure(value: number) {
      this.exposure = value;
    },
    
    adjustRotation(angle: number) {
      this.rotation = angle;
    },
    
    adjustIntensity(intensity: number) {
      this.intensity = intensity;
    },
    
    adjustDehazeStrength(strength: number) {
      this.dehazeStrength = strength;
    },
    
    // HSL调整
    adjustHSL(hsl: HSL) {
      this.hsl = hsl;
    },
    
    adjustHue(hue: number) {
      this.hsl.hue = hue;
    },
    
    adjustLightness(lightness: number) {
      this.hsl.lightness = lightness;
    },
    
    // 裁剪区域更新
    updateCropArea(newCropArea: CropArea) {
      this.cropArea = newCropArea;
    },
    
    // 光照效果设置
    setLightingEffect({ x, y, strength }: { x: number; y: number; strength: number }) {
      this.lightX = x;
      this.lightY = y;
      this.lightStrength = strength;
    },
    
    // 平滑半径调整
    adjustSmoothingRadius(radius: number) {
      this.smoothingRadius = radius;
    },
    
    // 水印选项调整
    adjustWatermarkOption(options: Partial<WatermarkOptions>) {
      this.watermarkOption = { ...this.watermarkOption, ...options };
    },
    
    // 曲线调整
    updateCurve(channel: 'red' | 'green' | 'blue', index: number, value: number) {
      if (channel === 'red') {
        this.curveAdjustment.redCurve[index].output = value;
      } else if (channel === 'green') {
        this.curveAdjustment.greenCurve[index].output = value;
      } else if (channel === 'blue') {
        this.curveAdjustment.blueCurve[index].output = value;
      }
    },
    
    // 色温调整
    updateColorTemperature(temperature: number) {
      this.colorTemperature = temperature;
    },
    
    // 主题样式更新
    updateVarletStyle(style: VarletStyle) {
      this.selectVarletStyle = style;
    },
    
    // 色调映射设置
    setToneMappingType(type: ToneMappingType) {
      this.toneMappingConfig.type = type;
      // 根据类型设置默认参数
      switch (type) {
        case ToneMappingType.Reinhard:
          this.toneMappingConfig.params = { a: 0.18, maxLuminance: 1.0 };
          break;
        case ToneMappingType.ACES:
          this.toneMappingConfig.params = { exposure: 1.0, contrast: 1.0 };
          break;
        case ToneMappingType.Filmic:
          this.toneMappingConfig.params = { 
            contrast: 1.0, 
            shoulderStrength: 0.22, 
            midtoneContrast: 0.3, 
            blacksStrength: 0.1 
          };
          break;
      }
    },
    
    setToneMappingParams(params: any) {
      this.toneMappingConfig.params = params;
    },
    
    // 效果应用
    applyEffect(effect: OneClickActionToolType) {
      this.appliedEffect = { type: effect, id: Date.now() };
    },
    
    resetEffect() {
      this.appliedEffect = null;
    },
    
    applyAdjustment(adjustment: AdjustmentToolType) {
      this.appliedAdjustment = { type: adjustment, id: Date.now() };
    },
    
    applyEditTool(editTool: EditToolType) {
      this.appliedEditTool = { type: editTool, id: Date.now() };
    },
  },
});