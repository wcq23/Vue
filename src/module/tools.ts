import { CanvasContext } from '../types/contextType';
import { DrawingToolType, EditToolType, AdjustmentToolType, OneClickActionToolType } from '../types/toolType';
import { CropArea } from '../types/cropAreaType';
import { HSL } from '../types/HSLType';
import { WatermarkOptions } from '../types/watermarkType';
import { CurveAdjustmentState } from '../types/curveType';
import { ToneMappingConfig } from '../types/toneMappingConfigType';
import { BeautifyParams } from '../types/beautifyType';
import { useUndoRedoStore } from '../store/undoRedoStore';

// 本地定义ToolType联合类型
type ToolType = 
  | DrawingToolType 
  | EditToolType 
  | AdjustmentToolType 
  | OneClickActionToolType;

// 导入各个处理模块
import { startDrawing, draw, stopDrawing } from './drawing';
import { adjustBrightness } from './brightness';
import { adjustContrast } from './contrast';
import { adjustSaturation } from './saturation';
import { adjustHSL } from './hsl';
import { cropImage } from './crop';
import { addWatermark } from './watermark';
import { applyCurveAdjustment } from './curve';
import { applyToneMapping } from './toneMapping';
import { applyBeautify } from './beautify';
import { loadImageFromFile, loadImageFromUrl } from './imageIO/imageLoad';
import { saveImage } from './imageIO/imageSave';

/**
 * 工具管理器类
 * 统一管理所有图像处理工具
 */
export class ToolManager {
  private canvasContext: CanvasContext | null = null;
  private currentTool: ToolType | null = null;

  /**
   * 初始化工具管理器
   */
  init(canvasContext: CanvasContext): void {
    this.canvasContext = canvasContext;
  }

  /**
   * 设置当前工具
   */
  setTool(tool: ToolType): void {
    this.currentTool = tool;
    console.log(`Current tool set to: ${tool}`);
  }

  /**
   * 获取当前工具
   */
  getCurrentTool(): ToolType | null {
    return this.currentTool;
  }

  /**
   * 检查是否正在使用绘图工具
   */
  isDrawingTool(): boolean {
    return this.currentTool === ToolType.BRUSH || this.currentTool === ToolType.ERASER;
  }

  // ====== 绘图相关方法 ======
  
  /**
   * 开始绘图
   */
  startDrawing(x: number, y: number, color: string, lineWidth: number): void {
    if (!this.canvasContext || !this.isDrawingTool()) return;
    startDrawing(this.canvasContext, x, y, color, lineWidth, this.currentTool!);
  }

  /**
   * 进行绘图
   */
  draw(x: number, y: number): void {
    if (!this.canvasContext || !this.isDrawingTool()) return;
    draw(this.canvasContext, x, y);
  }

  /**
   * 停止绘图
   */
  stopDrawing(): void {
    if (!this.canvasContext || !this.isDrawingTool()) return;
    stopDrawing(this.canvasContext);
  }

  // ====== 图像调整相关方法 ======
  
  /**
   * 调整亮度
   */
  adjustBrightness(brightness: number): void {
    if (!this.canvasContext) return;
    adjustBrightness(this.canvasContext, brightness);
  }

  /**
   * 调整对比度
   */
  adjustContrast(contrast: number): void {
    if (!this.canvasContext) return;
    adjustContrast(this.canvasContext, contrast);
  }

  /**
   * 调整饱和度
   */
  adjustSaturation(saturation: number): void {
    if (!this.canvasContext) return;
    adjustSaturation(this.canvasContext, saturation);
  }

  /**
   * 调整HSL
   */
  adjustHSL(hsl: HSL): void {
    if (!this.canvasContext) return;
    adjustHSL(this.canvasContext, hsl);
  }

  /**
   * 应用曲线调整
   */
  applyCurve(curveState: CurveAdjustmentState): void {
    if (!this.canvasContext) return;
    applyCurveAdjustment(this.canvasContext, curveState);
  }

  /**
   * 应用色调映射
   */
  applyToneMapping(config: ToneMappingConfig): void {
    if (!this.canvasContext) return;
    applyToneMapping(this.canvasContext, config);
  }

  /**
   * 应用美颜效果
   */
  applyBeautify(params: BeautifyParams): void {
    if (!this.canvasContext) return;
    applyBeautify(this.canvasContext, params);
  }

  // ====== 图像编辑相关方法 ======
  
  /**
   * 裁剪图像
   */
  cropImage(cropArea: CropArea): void {
    if (!this.canvasContext) return;
    cropImage(this.canvasContext, cropArea);
  }

  /**
   * 添加水印
   */
  addWatermark(options: WatermarkOptions): void {
    if (!this.canvasContext) return;
    addWatermark(this.canvasContext, options);
  }

  // ====== 图像IO相关方法 ======
  
  /**
   * 从文件加载图像
   */
  loadImageFromFile(file: File): Promise<void> {
    if (!this.canvasContext) {
      return Promise.reject(new Error('Canvas context not initialized'));
    }
    return loadImageFromFile(this.canvasContext, file);
  }

  /**
   * 从URL加载图像
   */
  loadImageFromUrl(url: string): Promise<void> {
    if (!this.canvasContext) {
      return Promise.reject(new Error('Canvas context not initialized'));
    }
    return loadImageFromUrl(this.canvasContext, url);
  }

  /**
   * 保存图像
   */
  saveImage(filename: string = 'edited-image', format: string = 'png'): void {
    if (!this.canvasContext) return;
    saveImage(this.canvasContext, filename, format);
  }

  /**
   * 撤销操作
   */
  undo(): void {
    if (!this.canvasContext) return;
    const undoRedoStore = useUndoRedoStore();
    const prevState = undoRedoStore.undo();
    if (prevState && this.canvasContext.isValid()) {
      const ctx = this.canvasContext.getContext().value!;
      ctx.putImageData(prevState, 0, 0);
    }
  }

  /**
   * 重做操作
   */
  redo(): void {
    if (!this.canvasContext) return;
    const undoRedoStore = useUndoRedoStore();
    const nextState = undoRedoStore.redo();
    if (nextState && this.canvasContext.isValid()) {
      const ctx = this.canvasContext.getContext().value!;
      ctx.putImageData(nextState, 0, 0);
    }
  }

  /**
   * 清除画布
   */
  clearCanvas(): void {
    if (!this.canvasContext || !this.canvasContext.isValid()) return;
    
    const canvas = this.canvasContext.getCanvas().value!;
    const ctx = this.canvasContext.getContext().value!;
    
    // 保存当前状态到历史记录
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const undoRedoStore = useUndoRedoStore();
    undoRedoStore.saveCanvasState(imageData);
    
    // 清除画布
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  /**
   * 重置工具管理器
   */
  reset(): void {
    this.canvasContext = null;
    this.currentTool = null;
  }
}

// 创建单例实例
export const toolManager = new ToolManager();