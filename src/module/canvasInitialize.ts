import { CanvasContext } from '../types/contextType';

/**
 * 初始化Canvas
 * 设置画布大小和默认样式
 */
export function initializeCanvas(canvasContext: CanvasContext, width?: number, height?: number): void {
  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return;
  }

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;

  // 设置画布的实际大小
  function resizeCanvas() {
    // 获取父容器的尺寸
    const container = canvas.parentElement;
    if (!container) return;

    // 设置画布尺寸，考虑高DPI屏幕
    const dpr = window.devicePixelRatio || 1;
    
    // 如果传入了width和height参数，使用这些参数，否则使用父容器的尺寸
    let targetWidth = width || container.clientWidth;
    let targetHeight = height || container.clientHeight;
    
    // 确保最小尺寸
    targetWidth = Math.max(targetWidth, 200);
    targetHeight = Math.max(targetHeight, 200);
    
    // 设置画布的CSS尺寸
    canvas.style.width = `${targetWidth}px`;
    canvas.style.height = `${targetHeight}px`;
    
    // 设置画布的实际像素尺寸，以获得清晰的渲染
    canvas.width = targetWidth * dpr;
    canvas.height = targetHeight * dpr;
    
    // 调整上下文的缩放
    ctx.scale(dpr, dpr);
    
    // 设置默认样式
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  // 初始化调整大小
  resizeCanvas();
  
  // 添加窗口大小变化监听器
  window.addEventListener('resize', resizeCanvas);
  
  // 设置画布样式
  canvas.style.cursor = 'crosshair';
  canvas.style.border = '1px solid #e0e0e0';
  canvas.style.borderRadius = '8px';
  canvas.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
  canvas.style.transition = 'border-color 0.3s ease';
}

/**
 * 清除Canvas
 */
export function clearCanvas(canvasContext: CanvasContext): void {
  if (!canvasContext.isValid()) return;

  const canvas = canvasContext.getCanvas().value!;
    const ctx = canvasContext.getContext().value!;
  
  // 保存当前变换状态
  ctx.save();
  
  // 清除整个画布
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0); // 重置变换
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // 恢复变换状态
  ctx.restore();
}

/**
 * 调整Canvas大小以适应高DPI屏幕
 */
export function adjustCanvasSizeForHighDPI(canvasContext: CanvasContext): void {
  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return;
  }

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  const dpr = window.devicePixelRatio || 1;
  
  // 获取父容器尺寸
  const container = canvas.parentElement;
  if (!container) return;
  
  const rect = container.getBoundingClientRect();
  
  // 设置CSS尺寸
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  
  // 设置实际像素尺寸
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  
  // 调整上下文缩放
  ctx.scale(dpr, dpr);
}