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
  
  actions: {
    // 初始化画布状态
    initializeCanvasState(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
      this.clearHistory();
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      this.saveCanvasState(imageData);
    },
    
    // 保存当前画布状态
    saveCanvasState(imageData: ImageData) {
      // 如果当前不是在历史记录的最后位置，清除后面的历史
      if (this.currentIndex < this.history.length - 1) {
        this.history = this.history.slice(0, this.currentIndex + 1);
      }
      
      // 添加新状态
      const newState: CanvasState = {
        imageData: imageData,
        timestamp: Date.now(),
      };
      
      this.history.push(newState);
      this.currentIndex = this.history.length - 1;
      
      // 如果历史记录超过最大限制，删除最旧的记录
      if (this.history.length > this.maxHistorySize) {
        this.history.shift();
        this.currentIndex--;
      }
    },
    
    // 撤销操作
    undo(ctx: CanvasRenderingContext2D): boolean {
      if (this.currentIndex > 0) {
        this.currentIndex--;
        const state = this.history[this.currentIndex];
        ctx.putImageData(state.imageData, 0, 0);
        return true;
      }
      return false;
    },
    
    // 重做操作
    redo(ctx: CanvasRenderingContext2D): boolean {
      if (this.currentIndex < this.history.length - 1) {
        this.currentIndex++;
        const state = this.history[this.currentIndex];
        ctx.putImageData(state.imageData, 0, 0);
        return true;
      }
      return false;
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