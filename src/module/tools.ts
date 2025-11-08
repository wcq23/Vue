
import { CanvasContext } from '../types/contextType';
import { ref } from 'vue';
import { DrawingToolType, EditToolType, AdjustmentToolType, OneClickActionToolType } from '../types/toolType';
import { CropArea } from '../types/cropAreaType';
import { HSL } from '../types/HSLType';
import { WatermarkOptions } from '../types/watermarkType';
import { CurveAdjustmentState } from '../types/curveType';
import { ToneMappingConfig } from '../types/toneMappingConfigType';
import { BeautifyParams } from '../types/beautifyType';
// 延迟导入store，避免初始化顺序问题
import { usePropertyStore } from '../store/propertyStore';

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
import { cropImage, validateCropArea } from './crop';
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
 public currentTool = ref<ToolType | null>(null);
  private propertyStore: ReturnType<typeof usePropertyStore> | null = null;

  /**
   * 初始化工具管理器
   */
  constructor() {
    // 不在这里初始化propertyStore，避免Pinia实例未创建的问题
  }

  /**
   * 初始化工具管理器
   */
  init(canvasContext: CanvasContext): void {
    this.canvasContext = canvasContext;
    // 在init方法中初始化propertyStore，确保Pinia实例已创建
    this.propertyStore = usePropertyStore();
  }

  /**
   * 设置当前工具
   */
  setTool(tool: ToolType): void {
    // 如果之前在绘图状态，先停止绘图
    if (this.isDrawingTool()) {
      this.stopDrawing();
      // 重置绘图状态 - 直接在这里实现，而不是调用外部函数
      if (this.canvasContext) {
        const ctx = this.canvasContext.getContext().value;
        if (ctx) {
          // 重置绘图相关的画布状态
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1.0;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
        }
      }
    }
this.currentTool.value = tool;
    console.log(`Current tool set to: ${this.currentTool.value}`);
    // 如果切换到绘图工具，确保画布上下文状态正确
    if (this.canvasContext && this.isDrawingTool()) {
      const ctx = this.canvasContext.getContext().value;
      if (ctx) {
        // 重置画布上下文状态
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1.0;
      }
    }
  }

  /**
   * 获取当前工具
   */
  getCurrentTool(): ToolType | null {
    return this.currentTool.value;
  }

  /**
   * 检查是否正在使用绘图工具
   */
  isDrawingTool(): boolean {
    const tool = this.currentTool.value;
    return tool === DrawingToolType.BRUSH || tool === DrawingToolType.ERASER;
  }

  // ====== 绘图相关方法 ======
  
  /**
   * 开始绘图
   */
  startDrawing(x: number, y: number, color: string, lineWidth: number): void {
    if (!this.canvasContext || !this.isDrawingTool()) return;
    // 创建一个MouseEvent模拟对象传递给drawing.ts中的startDrawing函数
    const mockEvent = {
      clientX: x,
      clientY: y
    } as MouseEvent;
    // 获取propertyStore中的不透明度值
    const propertyStore = usePropertyStore();
    const opacity = propertyStore.opacity;
    // 确保正确转换工具类型为字符串
    const toolType = this.currentTool.value === DrawingToolType.BRUSH ? 'brush' : 'eraser';
    // 传递不透明度参数
    startDrawing(mockEvent, this.canvasContext, toolType, color, lineWidth, opacity);
  }

  /**
   * 进行绘图
   */
  draw(x: number, y: number): void {
    if (!this.canvasContext || !this.isDrawingTool()) return;
    // 创建一个MouseEvent模拟对象传递给drawing.ts中的draw函数
    const mockEvent = {
      clientX: x,
      clientY: y
    } as MouseEvent;
    draw(mockEvent, this.canvasContext);
  }

  /**
   * 停止绘图
   */
  async stopDrawing(): Promise<void> {
    if (!this.canvasContext || !this.isDrawingTool()) return;
    stopDrawing(this.canvasContext);
    // 绘图完成后保存状态
    await this.saveCurrentState();
  }

  // ====== 图像调整相关方法 ======
  
  /**
   * 调整亮度
   */
  async adjustBrightness(brightness: number): Promise<void> {
    if (!this.canvasContext) return;
    adjustBrightness(this.canvasContext, brightness);
    // 调整后保存状态（使用await确保异步操作完成）
    await this.saveCurrentState();
  }

  /**
   * 调整对比度
   */
  async adjustContrast(contrast: number): Promise<void> {
    if (!this.canvasContext) return;
    adjustContrast(this.canvasContext, contrast);
    // 调整后保存状态（使用await确保异步操作完成）
    await this.saveCurrentState();
  }

  /**
   * 调整饱和度
   */
  async adjustSaturation(saturation: number): Promise<void> {
    if (!this.canvasContext) return;
    adjustSaturation(this.canvasContext, saturation);
    // 调整后保存状态（使用await确保异步操作完成）
    await this.saveCurrentState();
  }

  /**
   * 调整HSL
   */
  async adjustHSL(hsl: HSL): Promise<void> {
    if (!this.canvasContext) return;
    adjustHSL(this.canvasContext, hsl);
    // 调整后保存状态（使用await确保异步操作完成）
    await this.saveCurrentState();
  }

  /**
   * 应用曲线调整
   */
  async applyCurve(curveState: CurveAdjustmentState): Promise<void> {
    if (!this.canvasContext) return;
    applyCurveAdjustment(this.canvasContext, curveState);
    // 调整后保存状态（使用await确保异步操作完成）
    await this.saveCurrentState();
  }

  /**
   * 应用色调映射
   */
  async applyToneMapping(config: ToneMappingConfig): Promise<void> {
    if (!this.canvasContext) return;
    applyToneMapping(this.canvasContext, config);
    // 调整后保存状态（使用await确保异步操作完成）
    await this.saveCurrentState();
  }

  /**
   * 应用美颜效果
   */
  async applyBeautify(params: BeautifyParams): Promise<void> {
    if (!this.canvasContext) return;
    applyBeautify(this.canvasContext, params);
    // 调整后保存状态（使用await确保异步操作完成）
    await this.saveCurrentState();
  }

  /**
   * 水平翻转图像
   */
  flipImageHorizontal(): void {
    try {
      if (!this.canvasContext || !this.canvasContext.isValid()) {
        console.error('水平翻转失败: Canvas context未初始化或无效');
        return;
      }
      
      console.log('执行水平翻转操作');
      
      const canvas = this.canvasContext.getCanvas().value;
      const ctx = this.canvasContext.getContext().value;
      
      if (!canvas || !ctx) {
        console.error('水平翻转失败: 无法获取canvas或context');
        return;
      }
      
      // 保存当前状态
      this.saveCurrentState();
      
      // 创建临时画布
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext('2d');
      
      if (!tempCtx) {
        console.error('水平翻转失败: 无法创建临时画布context');
        return;
      }
      
      // 在临时画布上绘制翻转后的图像
      tempCtx.save();
      tempCtx.translate(canvas.width, 0);
      tempCtx.scale(-1, 1);
      tempCtx.drawImage(canvas, 0, 0);
      tempCtx.restore();
      
      // 清空原画布并绘制翻转后的图像
      canvas.width = tempCanvas.width;
      canvas.height = tempCanvas.height;
      ctx.drawImage(tempCanvas, 0, 0);
      
      console.log('水平翻转操作执行成功');
      
      // 保存新状态
      this.saveCurrentState();
    } catch (error) {
      console.error('水平翻转操作执行失败:', error);
    }
  }

  /**
   * 垂直翻转图像
   */
  flipImageVertical(): void {
    try {
      if (!this.canvasContext || !this.canvasContext.isValid()) {
        console.error('垂直翻转失败: Canvas context未初始化或无效');
        return;
      }
      
      console.log('执行垂直翻转操作');
      
      const canvas = this.canvasContext.getCanvas().value;
      const ctx = this.canvasContext.getContext().value;
      
      if (!canvas || !ctx) {
        console.error('垂直翻转失败: 无法获取canvas或context');
        return;
      }
      
      // 保存当前状态
      this.saveCurrentState();
      
      // 创建临时画布
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext('2d');
      
      if (!tempCtx) {
        console.error('垂直翻转失败: 无法创建临时画布context');
        return;
      }
      
      // 在临时画布上绘制翻转后的图像
      tempCtx.save();
      tempCtx.translate(0, canvas.height);
      tempCtx.scale(1, -1);
      tempCtx.drawImage(canvas, 0, 0);
      tempCtx.restore();
      
      // 清空原画布并绘制翻转后的图像
      canvas.width = tempCanvas.width;
      canvas.height = tempCanvas.height;
      ctx.drawImage(tempCanvas, 0, 0);
      
      console.log('垂直翻转操作执行成功');
      
      // 保存新状态
      this.saveCurrentState();
    } catch (error) {
      console.error('垂直翻转操作执行失败:', error);
    }
  }

  /**
   * 旋转图像
   * @param angle 旋转角度（90度倍数）
   */
  rotateImage(angle: number): void {
    try {
      if (!this.canvasContext || !this.canvasContext.isValid()) {
        console.error('旋转失败: Canvas context未初始化或无效');
        return;
      }
      
      console.log('执行旋转操作，角度:', angle);
      
      const canvas = this.canvasContext.getCanvas().value;
      const ctx = this.canvasContext.getContext().value;
      
      if (!canvas || !ctx) {
        console.error('旋转失败: 无法获取canvas或context');
        return;
      }
      
      // 保存当前状态
      this.saveCurrentState();
      
      // 获取当前图像数据
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // 创建临时画布用于旋转
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      
      if (!tempCtx) {
        console.error('旋转失败: 无法创建临时画布context');
        return;
      }
      
      // 根据旋转角度调整画布尺寸
      if (Math.abs(angle) === 90 || Math.abs(angle) === 270) {
        tempCanvas.width = canvas.height;
        tempCanvas.height = canvas.width;
      } else {
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
      }
      
      // 移动原点到中心并旋转
      tempCtx.save();
      tempCtx.translate(tempCanvas.width / 2, tempCanvas.height / 2);
      tempCtx.rotate((angle * Math.PI) / 180);
      
      // 绘制图像到旋转后的位置
      tempCtx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
      tempCtx.restore();
      
      // 调整原画布尺寸并绘制旋转后的图像
      canvas.width = tempCanvas.width;
      canvas.height = tempCanvas.height;
      ctx.drawImage(tempCanvas, 0, 0);
      
      console.log('旋转操作执行成功');
      
      // 保存新状态
      this.saveCurrentState();
    } catch (error) {
      console.error('旋转操作执行失败:', error);
    }
  }

  /**
   * 应用灰度效果
   */
  applyGrayscale(): void {
    try {
      if (!this.canvasContext || !this.canvasContext.isValid()) {
        console.error('灰度处理失败: Canvas context未初始化或无效');
        return;
      }
      
      console.log('执行灰度处理操作');
      
      const canvas = this.canvasContext.getCanvas().value;
      const ctx = this.canvasContext.getContext().value;
      
      if (!canvas || !ctx) {
        console.error('灰度处理失败: 无法获取canvas或context');
        return;
      }
      
      // 保存当前状态
      this.saveCurrentState();
      
      // 获取图像数据
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // 遍历所有像素，应用灰度算法
      for (let i = 0; i < data.length; i += 4) {
        // 使用加权平均法计算灰度值
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        data[i] = gray;     // R
        data[i + 1] = gray; // G
        data[i + 2] = gray; // B
        // A通道保持不变
      }
      
      // 将处理后的数据绘制回画布
      ctx.putImageData(imageData, 0, 0);
      
      console.log('灰度处理操作执行成功');
      
      // 保存新状态
      this.saveCurrentState();
    } catch (error) {
      console.error('灰度处理操作执行失败:', error);
    }
  }

  /**
   * 应用反相效果
   */
  applyInvert(): void {
    try {
      if (!this.canvasContext || !this.canvasContext.isValid()) {
        console.error('反相处理失败: Canvas context未初始化或无效');
        return;
      }
      
      console.log('执行反相处理操作');
      
      const canvas = this.canvasContext.getCanvas().value;
      const ctx = this.canvasContext.getContext().value;
      
      if (!canvas || !ctx) {
        console.error('反相处理失败: 无法获取canvas或context');
        return;
      }
      
      // 保存当前状态
      this.saveCurrentState();
      
      // 获取图像数据
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // 遍历所有像素，应用反相算法
      for (let i = 0; i < data.length; i += 4) {
        // 对RGB通道应用反相（255减去原始值）
        data[i] = 255 - data[i];     // R
        data[i + 1] = 255 - data[i + 1]; // G
        data[i + 2] = 255 - data[i + 2]; // B
        // A通道保持不变
      }
      
      // 将处理后的数据绘制回画布
      ctx.putImageData(imageData, 0, 0);
      
      console.log('反相处理操作执行成功');
      
      // 保存新状态
      this.saveCurrentState();
    } catch (error) {
      console.error('反相处理操作执行失败:', error);
    }
  }

  // ====== 图像编辑相关方法 ======
  
  /**
   * 重置裁剪选择框到全屏
   */
  resetCropSelection(): void {
    try {
      if (this.canvasContext && this.canvasContext.isValid() && this.propertyStore) {
        const canvas = this.canvasContext.getCanvas()?.value;
        if (canvas) {
          // 创建全屏裁剪区域
          const fullCropArea: CropArea = {
            x: 0,
            y: 0,
            width: canvas.width,
            height: canvas.height
          };
          // 更新propertyStore中的裁剪区域
          this.propertyStore.updateCropArea(fullCropArea);
        }
      }
    } catch (error) {
      console.error('重置裁剪选择框失败:', error);
    }
  }
  
  /**
   * 取消裁剪操作
   */
  cancelCrop(): void {
    try {
      // 重置裁剪区域并切换到默认工具
      this.resetCropSelection();
      // 切换回选择工具（如果有）
      this.setTool(EditToolType.SELECT);
    } catch (error) {
      console.error('取消裁剪操作失败:', error);
    }
  }
  
  /**
   * 裁剪图像
   * @param cropArea 裁剪区域
   * @returns Promise<boolean> 是否裁剪成功
   */
  async cropImage(cropArea: CropArea): Promise<boolean> {
    try {
      // 验证CanvasContext
      if (!this.canvasContext || !this.canvasContext.isValid()) {
        console.error('裁剪失败: Canvas context未初始化或无效');
        return false;
      }
      
      // 验证cropImage函数是否正确导入
      if (typeof cropImage !== 'function') {
        console.error('裁剪失败: cropImage函数未正确导入');
        return false;
      }
      
      const canvas = this.canvasContext.getCanvas().value;
      if (!canvas) {
        console.error('裁剪失败: 无法获取canvas元素');
        return false;
      }

      // 验证并调整裁剪区域
      const validCropArea = validateCropArea(cropArea, canvas.width, canvas.height);
      if (!validCropArea) {
        console.error('裁剪失败: 无效的裁剪区域');
        return false;
      }
      
      // 保存裁剪前的状态（用于撤销操作）
      await this.saveCurrentState();
      
      // 执行裁剪操作（异步）
      const cropResult = await cropImage(this.canvasContext, validCropArea);
      
      if (!cropResult) {
        console.error('裁剪操作执行失败');
        return false;
      }
      
      // 保存裁剪后的状态
      await this.saveCurrentState();
      
      // 重置裁剪区域
      this.resetCropSelection();
      
      return true;
    } catch (error) {
      console.error('裁剪操作执行异常:', error);
      return false;
    }
  }

  /**
   * 添加水印
   * @returns Promise<boolean> 是否添加水印成功
   */
  async addWatermark(options: WatermarkOptions): Promise<boolean> {
    try {
      if (!this.canvasContext) {
        console.error('添加水印失败: Canvas context未初始化');
        return false;
      }
      
      if (!this.canvasContext.isValid()) {
        console.error('添加水印失败: Canvas context无效');
        return false;
      }
      
      // 参数验证
      if (!options || !options.text) {
        console.error('添加水印失败: 水印文本不能为空');
        return false;
      }
      
      // 确保选项符合接口定义
      const validOptions: WatermarkOptions = {
        type: 'text',
        text: options.text,
        fontSize: options.fontSize || 24,
        font: options.font || 'Arial',
        color: options.color || '#000000',
        opacity: options.opacity !== undefined ? options.opacity : 50,
        position: typeof options.position === 'string' ? options.position : 'bottom-right',
        rotate: options.rotate || 0
      };
      
      console.log('执行添加水印操作，选项:', validOptions);
      
      // 执行添加水印（异步）
      const result = await addWatermark(this.canvasContext, validOptions);
      
      if (!result) {
        console.error('添加水印操作执行失败');
        return false;
      }
      
      // 添加水印后保存状态
      const saveResult = await this.saveCurrentState();
      
      if (saveResult) {
        console.log('水印添加成功，状态已保存');
      } else {
        console.warn('水印添加成功，但状态保存失败');
      }
      
      return true;
    } catch (error) {
      console.error('添加水印操作执行失败:', error);
      return false;
    }
  }

  // ====== 图像IO相关方法 ======
  
  /**
   * 从文件加载图像
   */
  async loadImageFromFile(file: File): Promise<void> {
    if (!this.canvasContext) {
      throw new Error('Canvas context not initialized');
    }
    await loadImageFromFile(this.canvasContext, file);
    // 加载图像后保存初始状态
    await this.saveCurrentState();
  }

  /**
   * 从URL加载图像
   */
  async loadImageFromUrl(url: string): Promise<void> {
    if (!this.canvasContext) {
      throw new Error('Canvas context not initialized');
    }
    await loadImageFromUrl(url, this.canvasContext);
    // 加载图像后保存初始状态
    await this.saveCurrentState();
  }

  /**
   * 保存图像
   */
  saveImage(filename: string = 'edited-image', format: 'png' | 'jpeg' | 'webp' = 'png'): void {
    if (!this.canvasContext) return;
    // 使用正确的参数调用saveImage函数
    // 文件名和扩展名处理将在saveImage函数内部完成
    saveImage(this.canvasContext, format);
  }

  /**
   * 撤销操作
   */
  async undo(): Promise<boolean> {
    console.log('工具管理器: 执行撤销操作');
    if (!this.canvasContext) {
      console.log('撤销失败: canvasContext不存在');
      return false;
    }
    if (!this.canvasContext.isValid()) {
      console.log('撤销失败: canvasContext无效');
      return false;
    }
    
    try {
      // 使用import动态导入
      const { useUndoRedoStore } = await import('../store/undoRedoStore');
      const undoRedoStore = useUndoRedoStore();
      const ctx = this.canvasContext.getContext().value;
      
      if (!ctx) {
        console.log('撤销失败: 无法获取上下文');
        return false;
      }
      
      const result = undoRedoStore.undo(ctx);
      console.log(`工具管理器: 撤销操作结果=${result}`);
      return result;
    } catch (error) {
      console.error('撤销操作失败:', error);
      return false;
    }
  }

  /**
   * 重做操作
   */
  async redo(): Promise<boolean> {
    console.log('工具管理器: 执行重做操作');
    if (!this.canvasContext) {
      console.log('重做失败: canvasContext不存在');
      return false;
    }
    if (!this.canvasContext.isValid()) {
      console.log('重做失败: canvasContext无效');
      return false;
    }
    
    try {
      // 使用import动态导入
      const { useUndoRedoStore } = await import('../store/undoRedoStore');
      const undoRedoStore = useUndoRedoStore();
      const ctx = this.canvasContext.getContext().value;
      
      if (!ctx) {
        console.log('重做失败: 无法获取上下文');
        return false;
      }
      
      const result = undoRedoStore.redo(ctx);
      console.log(`工具管理器: 重做操作结果=${result}`);
      return result;
    } catch (error) {
      console.error('重做操作失败:', error);
      return false;
    }
  }

  // 保存当前画布状态到历史记录
  async saveCurrentState(): Promise<boolean> {
    if (!this.canvasContext || !this.canvasContext.isValid()) {
      console.warn('Canvas上下文无效，无法保存状态');
      return false;
    }
    
    try {
      console.log('tools: 尝试保存当前状态');
      // 使用import动态导入
      const { useUndoRedoStore } = await import('../store/undoRedoStore');
      const undoRedoStore = useUndoRedoStore();
      const canvas = this.canvasContext.getCanvas().value;
      const ctx = this.canvasContext.getContext().value;
      
      if (!canvas || !ctx) {
        console.error('tools: Canvas或Context为空');
        return false;
      }

      console.log('tools: 调用undoRedoStore.saveCanvasState');
      undoRedoStore.saveCanvasState(canvas, ctx);
      console.log('tools: 状态保存成功');
      return true;
    } catch (error) {
      console.error('tools: 保存状态失败:', error);
      return false;
    }
  }

  /**
   * 清除画布
   */
  async clearCanvas(): Promise<void> {
    if (!this.canvasContext || !this.canvasContext.isValid()) return;
    
    // 先保存当前状态
    await this.saveCurrentState();
    
    const canvas = this.canvasContext.getCanvas().value!;
    const ctx = this.canvasContext.getContext().value!;
    
    // 清除画布
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 清除后的状态也保存
    await this.saveCurrentState();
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