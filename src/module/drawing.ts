import { CanvasContext } from '../types/contextType';
import { useUndoRedoStore } from '../store/undoRedoStore';

// 绘图状态
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let currentTool = 'brush'; // 'brush' 或 'eraser'
let currentColor = '#000000';
let currentSize = 10;

/**
 * 开始绘图
 */
export function startDrawing(e: MouseEvent, canvasContext: CanvasContext, tool: 'brush' | 'eraser', color: string, size: number, opacity: number = 100): void {
  if (!canvasContext.isValid()) return;

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  
  // 从模拟事件中获取坐标（注意：这些坐标已经是相对于画布的坐标）
  lastX = e.clientX;
  lastY = e.clientY;
  
  isDrawing = true;
  currentTool = tool;
  currentColor = color;
  currentSize = size;
  
  // 设置绘图上下文属性
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size;
  
  // 设置不透明度（将0-100的范围转换为0-1）
  ctx.globalAlpha = opacity / 100;
  
  if (tool === 'brush') {
    ctx.strokeStyle = color;
  } else if (tool === 'eraser') {
    ctx.strokeStyle = '#f5f5f5'; // 假设画布背景色为浅灰色
    ctx.globalCompositeOperation = 'destination-out';
  }
  
  // 开始路径
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
}

/**
 * 绘制中
 */
export function draw(e: MouseEvent, canvasContext: CanvasContext): void {
  if (!isDrawing || !canvasContext.isValid()) return;

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  
  // 从模拟事件中获取坐标（注意：这些坐标已经是相对于画布的坐标）
  const currentX = e.clientX;
  const currentY = e.clientY;
  
  // 绘制线条
  ctx.lineTo(currentX, currentY);
  ctx.stroke();
  
  // 更新最后位置
  lastX = currentX;
  lastY = currentY;
}

/**
 * 停止绘图
 */
export function stopDrawing(canvasContext: CanvasContext): void {
  if (!isDrawing || !canvasContext.isValid()) return;

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  const undoRedoStore = useUndoRedoStore();
  
  // 结束路径
  ctx.closePath();
  
  // 重置合成操作和不透明度
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;
  
  isDrawing = false;
  
  // 保存当前状态到历史记录
  undoRedoStore.saveCanvasState(canvas, ctx);
}

/**
 * 清除绘图状态
 */
export function resetDrawingState(): void {
  isDrawing = false;
  lastX = 0;
  lastY = 0;
}

/**
 * 获取当前绘图状态
 */
export function getDrawingState(): {
  isDrawing: boolean;
  tool: string;
  color: string;
  size: number;
} {
  return {
    isDrawing,
    tool: currentTool,
    color: currentColor,
    size: currentSize,
  };
}

/**
 * 绘制单个点（点击时使用）
 */
export function drawPoint(x: number, y: number, canvasContext: CanvasContext, tool: 'brush' | 'eraser', color: string, size: number): void {
  if (!canvasContext.isValid()) return;

  const ctx = canvasContext.getContext().value!;
  
  ctx.save();
  
  if (tool === 'brush') {
    ctx.fillStyle = color;
    ctx.globalCompositeOperation = 'source-over';
  } else if (tool === 'eraser') {
    ctx.fillStyle = '#f5f5f5';
    ctx.globalCompositeOperation = 'destination-out';
  }
  
  ctx.beginPath();
  ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();
}