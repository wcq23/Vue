import { defineStore } from 'pinia';

interface CanvasState {
  imageData: ImageData;
  timestamp: number;
}

export const useUndoRedoStore = defineStore('undoRedoStore', {
  state: () => ({
    history: [] as CanvasState[],
    currentIndex: -1,
    maxHistorySize: 30, // 最大历史记录数量
  }),
  
  getters: {
    // 获取当前状态信息用于调试
    getStateInfo(): string {
      return `history.length=${this.history.length}, currentIndex=${this.currentIndex}, canUndo=${this.canUndo()}, canRedo=${this.canRedo()}`;
    }
  },
  
  actions: {
    // 初始化画布状态
  initializeCanvasState(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    try {
      console.log('undoRedoStore: 初始化画布状态');
      // 清除现有历史
      this.clearHistory();
      // 直接调用saveCanvasState方法，该方法接受canvas和ctx参数
      this.saveCanvasState(canvas, ctx);
      console.log('undoRedoStore: 初始化完成，当前状态:', this.getStateInfo);
    } catch (error) {
      console.error('undoRedoStore: 初始化画布状态失败:', error);
    }
  },
    
    // 保存当前画布状态
    saveCanvasState(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
      console.log('开始保存画布状态');
      try {
        // 验证参数
        if (!canvas || !ctx) {
          console.error('保存画布状态失败: canvas或ctx为空');
          return;
        }
        
        // 获取当前画布的ImageData
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        // 创建深拷贝的ImageData
        const dataCopy = new Uint8ClampedArray(imageData.data.length);
        dataCopy.set(imageData.data);
        const clonedImageData = new ImageData(dataCopy, imageData.width, imageData.height);
        
        // 创建状态对象
        const newState: CanvasState = {
          imageData: clonedImageData,
          timestamp: Date.now()
        };
        
        // 清除当前索引之后的历史记录
        if (this.currentIndex < this.history.length - 1) {
          console.log('清除后续历史记录');
          this.history = this.history.slice(0, this.currentIndex + 1);
        }
        
        // 添加新状态
        this.history.push(newState);
        this.currentIndex = this.history.length - 1;
        
        // 如果历史记录超过限制，删除最旧的状态
        if (this.history.length > this.maxHistorySize) {
          console.log('历史记录超过限制，删除最旧的状态');
          this.history.shift();
          this.currentIndex--;
        }
        
        console.log('画布状态保存完成，当前历史记录数量:', this.history.length, '当前索引:', this.currentIndex);
      } catch (error) {
        console.error('保存画布状态时出错:', error);
      }
    },
    
    // 撤销操作
    undo(ctx: CanvasRenderingContext2D): boolean {
      console.log(`尝试撤销: currentIndex=${this.currentIndex}, history.length=${this.history.length}`);
      
      // 额外的边界检查
      if (this.history.length === 0) {
        console.log('无法撤销: 历史记录为空');
        return false;
      }
      
      if (this.currentIndex <= 0) {
        console.log('无法撤销: 已经是最早状态');
        return false;
      }
      
      try {
        this.currentIndex--;
        const state = this.history[this.currentIndex];
        
        // 验证状态数据
        if (!state || !state.imageData) {
          console.error('撤销失败: 状态数据无效');
          return false;
        }
        
        console.log(`执行撤销: currentIndex=${this.currentIndex}, imageData width=${state.imageData.width}, height=${state.imageData.height}`);
        
        // 验证上下文
        if (!ctx) {
          console.error('撤销失败: 上下文无效');
          return false;
        }
        
        ctx.putImageData(state.imageData, 0, 0);
        console.log(`撤销成功: ${this.getStateInfo}`);
        return true;
      } catch (error) {
        console.error('撤销操作发生异常:', error);
        return false;
      }
    },
    
    // 重做操作
    redo(ctx: CanvasRenderingContext2D): boolean {
      console.log(`尝试重做: currentIndex=${this.currentIndex}, history.length=${this.history.length}`);
      
      // 额外的边界检查
      if (this.history.length === 0) {
        console.log('无法重做: 历史记录为空');
        return false;
      }
      
      if (this.currentIndex >= this.history.length - 1) {
        console.log('无法重做: 已经是最新状态');
        return false;
      }
      
      try {
        this.currentIndex++;
        const state = this.history[this.currentIndex];
        
        // 验证状态数据
        if (!state || !state.imageData) {
          console.error('重做失败: 状态数据无效');
          return false;
        }
        
        console.log(`执行重做: currentIndex=${this.currentIndex}, imageData width=${state.imageData.width}, height=${state.imageData.height}`);
        
        // 验证上下文
        if (!ctx) {
          console.error('重做失败: 上下文无效');
          return false;
        }
        
        ctx.putImageData(state.imageData, 0, 0);
        console.log(`重做成功: ${this.getStateInfo}`);
        return true;
      } catch (error) {
        console.error('重做操作发生异常:', error);
        return false;
      }
    },
    
    // 清除历史记录
    clearHistory() {
      this.history = [];
      this.currentIndex = -1;
    },
    
    // 检查是否可以撤销
    canUndo(): boolean {
      return this.currentIndex > 0;
    },
    
    // 检查是否可以重做
    canRedo(): boolean {
      return this.currentIndex < this.history.length - 1;
    },
  },
});