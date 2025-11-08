<template>
  <div class="canvas-container">
    <canvas
      ref="canvasRef"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
    ></canvas>
    <!-- 裁剪选择框 - 增强版 -->
  <div
    v-if="cropSelection.show"
    class="crop-selection"
    :style="{
      left: cropSelection.x + 'px',
      top: cropSelection.y + 'px',
      width: cropSelection.width + 'px',
      height: cropSelection.height + 'px',
      border: '2px dashed #ff0000',
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      position: 'absolute',
      pointerEvents: 'none'
    }"
  >
    <!-- 拖拽手柄 - 增强版 -->
    <div 
      class="crop-handle top-left"
      :style="{
        position: 'absolute',
        width: '10px',
        height: '10px',
        backgroundColor: '#ffffff',
        border: '2px solid #ff0000',
        borderRadius: '50%',
        left: '-6px',
        top: '-6px',
        cursor: 'nwse-resize'
      }"
    ></div>
    <div 
      class="crop-handle top-right"
      :style="{
        position: 'absolute',
        width: '10px',
        height: '10px',
        backgroundColor: '#ffffff',
        border: '2px solid #ff0000',
        borderRadius: '50%',
        right: '-6px',
        top: '-6px',
        cursor: 'nesw-resize'
      }"
    ></div>
    <div 
      class="crop-handle bottom-left"
      :style="{
        position: 'absolute',
        width: '10px',
        height: '10px',
        backgroundColor: '#ffffff',
        border: '2px solid #ff0000',
        borderRadius: '50%',
        left: '-6px',
        bottom: '-6px',
        cursor: 'nesw-resize'
      }"
    ></div>
    <div 
      class="crop-handle bottom-right"
      :style="{
        position: 'absolute',
        width: '10px',
        height: '10px',
        backgroundColor: '#ffffff',
        border: '2px solid #ff0000',
        borderRadius: '50%',
        right: '-6px',
        bottom: '-6px',
        cursor: 'nwse-resize'
      }"
    ></div>
  </div>
    <!-- 裁剪工具栏 -->
    <div       v-if="isCropTool && cropSelection.show" class="crop-toolbar">
      <button class="crop-button confirm" @click="applyCrop">确认裁剪</button>
      <button class="crop-button cancel" @click="cancelCrop">取消</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick, computed } from 'vue';
import { CanvasContext } from '../types/contextType';
import { toolManager } from '../module/tools';
import { usePropertyStore } from '../store/propertyStore';
import { useUndoRedoStore } from '../store/undoRedoStore';
import { initializeCanvas, adjustCanvasSizeForHighDPI } from '../module/canvasInitialize';
import { DrawingToolType, EditToolType } from '../types/toolType';
import { CropArea } from '../types/cropAreaType';

const props = defineProps<{
  width?: number;
  height?: number;
}>();

const emit = defineEmits<{
  canvasInitialized: [canvasContext: CanvasContext];
}>();

const canvasRef = ref<HTMLCanvasElement>();
const propertyStore = usePropertyStore();
const undoRedoStore = useUndoRedoStore();

let canvasContext: CanvasContext | null = null;
let isDrawing = false; // 用于绘图工具

// --- 裁剪相关状态 ---
const isCropTool = computed(() => toolManager.getCurrentTool() === EditToolType.CROP);
const isCreatingSelection = ref(false);
const startPos = ref({ x: 0, y: 0 });
const cropSelection = ref({
  show: false,
  x: 0,
  y: 0,
  width: 0,
  height: 0
});

// --- 生命周期钩子 ---
onMounted(async () => {
  await nextTick();
  if (canvasRef.value) {
    await initCanvas(canvasRef.value);
    
    // 添加窗口大小变化监听器
    window.addEventListener('resize', handleResize);
    
    // 初始调整
    handleResize();
  }
});

function handleResize() {
  if (canvasRef.value && canvasContext) {
    // 获取容器的实际尺寸
    const container = canvasRef.value.parentElement;
    if (!container) return;
    
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    // 获取canvas对象
    const canvas = canvasContext.getCanvas().value;
    if (!canvas) return;
    
    // 获取图片的原始尺寸（考虑DPR）
    const imageWidth = canvas.width / dpr;
    const imageHeight = canvas.height / dpr;
    
    // 让所有图片都撑满画布，使用Math.max来确保完全填充
    const widthScale = rect.width / imageWidth;
    const heightScale = rect.height / imageHeight;
    const scale = Math.max(widthScale, heightScale);
    
    const newWidth = imageWidth * scale;
    const newHeight = imageHeight * scale;
    
    // 设置canvas的CSS尺寸
    canvasRef.value.style.width = newWidth + 'px';
    canvasRef.value.style.height = newHeight + 'px';
    
    // 触发重绘
    emit('canvas-resized', { width: newWidth, height: newHeight });
  }
}

onBeforeUnmount(() => { 
  // 移除窗口大小变化监听器
  window.removeEventListener('resize', handleResize);
});

// --- 初始化 ---
async function initCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const canvasRefObj = ref(canvas);
  const ctxRefObj = ref(ctx);
  canvasContext = {
    canvas: canvasRefObj,
    ctx: ctxRefObj,
    getCanvas: () => canvasRefObj,
    getContext: () => ctxRefObj,
    isValid: () => !!(canvas && ctx),
    isCanvasValid: () => !!canvas,
    isContextValid: () => !!ctx,
  };
  
  const displayWidth = props.width || 1282;
  const displayHeight = props.height || 960;
  
  // 考虑DPI缩放初始化画布
  const dpr = window.devicePixelRatio || 1;
  initializeCanvas(canvasContext, displayWidth * dpr, displayHeight * dpr);
  
  // 设置画布的CSS显示尺寸
  canvas.style.width = `${displayWidth}px`;
  canvas.style.height = `${displayHeight}px`;
  
  adjustCanvasSizeForHighDPI(canvasContext);
  
  toolManager.init(canvasContext);
  if (canvasContext && canvasContext.isValid()) {
    undoRedoStore.initializeCanvasState(canvas, ctx);
  }
  toolManager.saveCurrentState();
  
  emit('canvasInitialized', canvasContext);
}

// --- 鼠标事件处理器 ---
function handleMouseDown(event: MouseEvent) {
  if (event.button !== 0 || !canvasRef.value) return;

  const currentTool = toolManager.getCurrentTool();
  const rect = canvasRef.value.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  
  console.log('Mouse down event received', { currentTool, x, y });

  switch (currentTool) {
    case EditToolType.CROP:
      console.log('Starting crop selection');
      startCropSelection(x, y);
      break;
    case EditToolType.WATERMARK:
      addWatermark(x, y);
      break;
    case DrawingToolType.BRUSH: case DrawingToolType.ERASER:
      startDrawing(x, y, currentTool);
      break;
  }
}

function handleMouseMove(event: MouseEvent) {
  if (!canvasRef.value) return;

  const rect = canvasRef.value.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const currentTool = toolManager.getCurrentTool();
  
  // 裁剪工具处理 - 只要是裁剪工具并且鼠标左键按下，就更新裁剪框
  if (currentTool === EditToolType.CROP && event.buttons === 1) {
    console.log('Updating crop selection during mouse move', { x, y });
    updateCropSelection(x, y);
  } else if (isDrawing && event.buttons === 1) {
    toolManager.draw(x, y);
  }
}

function handleMouseUp(event: MouseEvent) {
  // 确保是左键释放事件
  if (event.button === 0) {
    if (isCreatingSelection.value) {
      // 始终显示裁剪框，不再强制限制最小尺寸
      isCreatingSelection.value = false;
      // 确保裁剪框即使在释放鼠标后仍然可见
      cropSelection.value.show = true;
      console.log('Mouse up - Crop selection finalized', cropSelection.value);
    } else if (isDrawing) {
      isDrawing = false;
      toolManager.stopDrawing();
    }
  }
}

// --- 功能实现函数 ---
function startCropSelection(x: number, y: number) {
  isCreatingSelection.value = true;
  startPos.value = { x, y };
  
  // 直接使用点击位置作为裁剪框的起始点，设置一个明显的初始大小
  cropSelection.value = {
    show: true,
    x: x - 10, // 居中在点击位置
    y: y - 10, // 居中在点击位置
    width: 20, // 初始20px宽
    height: 20 // 初始20px高
  };
  
  console.log('Initial crop selection created', cropSelection.value);
  
  // 同步更新propertyStore中的裁剪区域信息
  if (propertyStore && propertyStore.updateCropArea) {
    const dpr = window.devicePixelRatio || 1;
    
    // 计算画布的实际缩放比例
    let scale = 1;
    if (canvasContext && canvasContext.getCanvas().value && canvasRef.value) {
      const canvas = canvasContext.getCanvas().value;
      const rect = canvasRef.value.getBoundingClientRect();
      const naturalWidth = canvas.width / dpr;
      const displayedWidth = rect.width;
      
      if (naturalWidth > 0) {
        scale = displayedWidth / naturalWidth;
      }
    }
    
    // 确保缩放比例不为0
    const safeScale = scale > 0 ? scale : 1;
    
    propertyStore.updateCropArea({
      x: Math.round((x / safeScale) * dpr),
      y: Math.round((y / safeScale) * dpr),
      width: Math.round((1 / safeScale) * dpr),
      height: Math.round((1 / safeScale) * dpr)
    });
  }
}

function updateCropSelection(currentX: number, currentY: number) {
  if (!canvasRef.value) return;

  const rect = canvasRef.value.getBoundingClientRect();
  
  // 计算画布的实际缩放比例 - 更可靠的计算方法
  let scale = 1;
  if (canvasContext && canvasContext.getCanvas().value) {
    const canvas = canvasContext.getCanvas().value;
    const computedStyle = window.getComputedStyle(canvasRef.value);
    const displayedWidth = parseFloat(computedStyle.width);
    const naturalWidth = canvas.width / (window.devicePixelRatio || 1);
    
    if (naturalWidth > 0) {
      scale = displayedWidth / naturalWidth;
    }
  }
  
  // 计算实际的裁剪坐标
  const clampedX = Math.max(0, Math.min(currentX, rect.width));
  const clampedY = Math.max(0, Math.min(currentY, rect.height));
  
  // 更新裁剪框信息 - 确保有合理的最小尺寸
  const width = Math.abs(clampedX - startPos.value.x);
  const height = Math.abs(clampedY - startPos.value.y);
  
  // 计算裁剪框位置
  const x = Math.min(clampedX, startPos.value.x);
  const y = Math.min(clampedY, startPos.value.y);
  
  cropSelection.value = {
    show: true,
    x: x,
    y: y,
    width: Math.max(5, width), // 确保至少5px宽，更明显
    height: Math.max(5, height) // 确保至少5px高，更明显
  };
  
  console.log('Crop selection updated', cropSelection.value);
  
  // 同步更新propertyStore中的裁剪区域信息
  if (propertyStore && propertyStore.updateCropArea) {
    const dpr = window.devicePixelRatio || 1;
    
    // 确保缩放比例不为0
    const safeScale = scale > 0 ? scale : 1;
    
    propertyStore.updateCropArea({
      x: Math.round((cropSelection.value.x / safeScale) * dpr),
      y: Math.round((cropSelection.value.y / safeScale) * dpr),
      width: Math.round((cropSelection.value.width / safeScale) * dpr),
      height: Math.round((cropSelection.value.height / safeScale) * dpr)
    });
  }
}

async function addWatermark(x: number, y: number) {
  if (!toolManager || !canvasContext) return;
  
  try {
    console.log('开始添加水印，选项:', propertyStore.watermarkOption);
    const success = await toolManager.addWatermark(propertyStore.watermarkOption);
    if (success) {
      console.log('水印添加成功');
    } else {
      console.error('水印添加失败，未返回成功状态');
    }
  } catch (error) {
    console.error('水印添加失败:', error);
  }
}

function startDrawing(x: number, y: number, tool: DrawingToolType) {
  isDrawing = true;
  const size = tool === DrawingToolType.BRUSH ? propertyStore.brushSize : propertyStore.eraserSize;
  const color = propertyStore.selectedColor;
  toolManager.startDrawing(x, y, color, size);
}

// --- 裁剪操作 ---
async function applyCrop() {
  if (!canvasContext || !canvasRef.value || !cropSelection.value.show) {
    return;
  }

  const canvas = canvasContext.getCanvas().value;
  if (!canvas) {
    return;
  }

  // 获取DPI缩放比例并创建裁剪区域对象
  const dpr = window.devicePixelRatio || 1;
  const cropArea: CropArea = {
    x: Math.round(cropSelection.value.x * dpr),
    y: Math.round(cropSelection.value.y * dpr),
    width: Math.round(cropSelection.value.width * dpr),
    height: Math.round(cropSelection.value.height * dpr),
  };

  // 确保裁剪区域有效且在画布范围内
  if (cropArea.width < 1 || cropArea.height < 1 ||
      cropArea.x < 0 || cropArea.y < 0 || 
      cropArea.x + cropArea.width > canvas.width || 
      cropArea.y + cropArea.height > canvas.height) {
    // 即使裁剪区域无效，也要隐藏裁剪框
    resetCropState();
    return;
  }

  // 执行裁剪
  await toolManager.cropImage(cropArea);
  
  // 无论裁剪是否成功，都重置裁剪状态
  resetCropState();
}

// 提取重置裁剪状态的函数，确保状态一致
function resetCropState() {
  // 重置裁剪选择状态
  isCreatingSelection.value = false;
  
  // 完全重置裁剪框状态
  cropSelection.value = { show: false, x: 0, y: 0, width: 0, height: 0 };
  
  // 切换回选择工具，确保完全退出裁剪模式
  toolManager.setTool(EditToolType.SELECT);
  
  // 同步重置propertyStore中的裁剪区域信息
  if (propertyStore && propertyStore.updateCropArea) {
    propertyStore.updateCropArea({ x: 0, y: 0, width: 0, height: 0 });
  }
  
  console.log('Crop state reset completely');
}

function cancelCrop() {
  isCreatingSelection.value = false;
  cropSelection.value = { show: false, x: 0, y: 0, width: 0, height: 0 };
  
  // 同步重置propertyStore中的裁剪区域信息
  if (propertyStore && propertyStore.updateCropArea) {
    propertyStore.updateCropArea({ x: 0, y: 0, width: 0, height: 0 });
  }
}
</script>

<style scoped>
.canvas-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background-color: #f5f5f5;
  background-image: 
    linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
    linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
    linear-gradient(-45deg, transparent 75%, #e0e0e0 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  width: 100%;
  max-width: 1200px;
  height: auto;
  margin: 0 auto; /* 水平居中 */
  overflow-x: hidden;
  overflow-y: hidden;
}
canvas {
  display: block;
  cursor: crosshair;
  width: 100%;
  height: auto;
  object-fit: contain; /* 确保图片保持比例完整显示 */
  max-height: calc(100vh - 200px); /* 确保不超过视口高度 */
}
.crop-selection {
  user-select: none;
  box-sizing: border-box;
  position: absolute;
  border: 2px dashed #4285f4;
  background-color: rgba(66, 133, 244, 0.2);
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5);
  cursor: move;
  pointer-events: all;
  z-index: 1000;
  transform-origin: top left;
}

.crop-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: #fff;
  border: 2px solid #4285f4;
}

.top-left {
  top: -5px;
  left: -5px;
  cursor: nw-resize;
}

.top-right {
  top: -5px;
  right: -5px;
  cursor: ne-resize;
}

.bottom-left {
  bottom: -5px;
  left: -5px;
  cursor: sw-resize;
}

.bottom-right {
  bottom: -5px;
  right: -5px;
  cursor: se-resize;
}

.crop-toolbar {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 100000;
  padding: 8px 16px;
  background-color: rgba(40, 40, 40, 0.9);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.crop-button {
  padding: 8px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.crop-button.confirm {
  background-color: #4285f4;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.crop-button.confirm:hover {
  background-color: #3367d6;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.crop-button.cancel {
  background-color: #f8f9fa;
  color: #202124;
}

.crop-button.cancel:hover {
  background-color: #e8eaed;
  transform: translateY(-1px);
}
</style>