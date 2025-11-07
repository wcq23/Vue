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
export function startDrawing(e: MouseEvent, canvasContext: CanvasContext, tool: 'brush' | 'eraser', color: string, size: number): void {
  if (!canvasContext.isValid()) return;

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  
  // 计算鼠标在画布上的坐标（考虑缩放）
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  
  lastX = (e.clientX - rect.left) * scaleX;
  lastY = (e.clientY - rect.top) * scaleY;
  
  isDrawing = true;
  currentTool = tool;
  currentColor = color;
  currentSize = size;
  
  // 设置绘图上下文属性
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size;
  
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
  
  // 计算鼠标在画布上的坐标
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  
  const currentX = (e.clientX - rect.left) * scaleX;
  const currentY = (e.clientY - rect.top) * scaleY;
  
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
  
  // 重置合成操作
  ctx.globalCompositeOperation = 'source-over';
  
  isDrawing = false;
  
  // 保存当前状态到历史记录
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  undoRedoStore.saveCanvasState(imageData);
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