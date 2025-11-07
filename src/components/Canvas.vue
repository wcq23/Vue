<template>
  <div class="canvas-container">
    <canvas
      ref="canvasRef"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
    ></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue';
import { CanvasContext } from '../types/contextType';
import { toolManager } from '../module/tools';
import { usePropertyStore } from '../store/propertyStore';
import { initializeCanvas, adjustCanvasSizeForHighDPI } from '../module/canvasInitialize';

const props = defineProps<{
  width?: number;
  height?: number;
}>();

const emit = defineEmits<{
  canvasInitialized: [canvasContext: CanvasContext];
}>();

const canvasRef = ref<HTMLCanvasElement>();
const propertyStore = usePropertyStore();

// Canvas上下文对象
let canvasContext: CanvasContext | null = null;

// 鼠标/触摸状态
let isDrawing = false;

// 组件挂载时初始化画布
onMounted(async () => {
  await nextTick();
  await initCanvas();
});

/**
 * 初始化画布
 */
async function initCanvas() {
  if (!canvasRef.value) return;
  
  // 创建Canvas上下文对象
  canvasContext = {
    canvas: ref(canvasRef.value!),
    ctx: ref(canvasRef.value!.getContext('2d')!),
    getCanvas: () => ref(canvasRef.value!),
    getContext: () => ref(canvasRef.value!.getContext('2d')!),
    isValid: () => {
      const canvas = canvasContext?.getCanvas().value;
      const ctx = canvasContext?.getContext().value;
      return canvas !== undefined && canvas !== null && ctx !== undefined && ctx !== null;
    },
    isCanvasValid: () => {
      const canvas = canvasContext?.getCanvas().value;
      return canvas !== undefined && canvas !== null;
    },
    isContextValid: () => {
      const ctx = canvasContext?.getContext().value;
      return ctx !== undefined && ctx !== null;
    }
  };
  
  // 设置画布大小
  const width = props.width || 800;
  const height = props.height || 600;
  initializeCanvas(canvasContext, width, height);
  
  // 处理高DPI屏幕
  adjustCanvasSizeForHighDPI(canvasContext);
  
  // 初始化工具管理器
  toolManager.init(canvasContext);
  
  // 发出初始化完成事件
  emit('canvasInitialized', canvasContext);
}

/**
 * 处理鼠标按下事件
 */
function handleMouseDown(event: MouseEvent) {
  if (!canvasRef.value || !toolManager.isDrawingTool()) return;
  
  const rect = canvasRef.value.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  
  isDrawing = true;
  toolManager.startDrawing(x, y, propertyStore.brushColor, propertyStore.brushSize);
}

/**
 * 处理鼠标移动事件
 */
function handleMouseMove(event: MouseEvent) {
  if (!isDrawing || !toolManager.isDrawingTool()) return;
  
  const rect = canvasRef.value!.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  
  toolManager.draw(x, y);
}

/**
 * 处理鼠标释放事件
 */
function handleMouseUp() {
  if (!isDrawing || !toolManager.isDrawingTool()) return;
  
  isDrawing = false;
  toolManager.stopDrawing();
}

/**
 * 处理触摸开始事件
 */
function handleTouchStart(event: TouchEvent) {
  event.preventDefault(); // 防止触摸滚动
  if (!canvasRef.value || !toolManager.isDrawingTool()) return;
  
  const rect = canvasRef.value.getBoundingClientRect();
  const touch = event.touches[0];
  const x = touch.clientX - rect.left;
  const y = touch.clientY - rect.top;
  
  isDrawing = true;
  toolManager.startDrawing(x, y, propertyStore.brushColor, propertyStore.brushSize);
}

/**
 * 处理触摸移动事件
 */
function handleTouchMove(event: TouchEvent) {
  event.preventDefault(); // 防止触摸滚动
  if (!isDrawing || !toolManager.isDrawingTool()) return;
  
  const rect = canvasRef.value!.getBoundingClientRect();
  const touch = event.touches[0];
  const x = touch.clientX - rect.left;
  const y = touch.clientY - rect.top;
  
  toolManager.draw(x, y);
}

/**
 * 处理触摸结束事件
 */
function handleTouchEnd() {
  if (!isDrawing || !toolManager.isDrawingTool()) return;
  
  isDrawing = false;
  toolManager.stopDrawing();
}

/**
 * 监听画布大小变化
 */
watch(
  () => [props.width, props.height],
  async () => {
    if (!canvasContext) return;
    await nextTick();
    const width = props.width || 800;
    const height = props.height || 600;
    initializeCanvas(canvasContext, width, height);
    adjustCanvasSizeForHighDPI(canvasContext);
  }
);

/**
 * 导出方法供父组件调用
 */
defineExpose({
  getCanvasContext: (): CanvasContext | null => canvasContext,
  redraw: async () => {
    if (!canvasContext) return;
    await nextTick();
    adjustCanvasSizeForHighDPI(canvasContext!);
  }
});
</script>

<style scoped>
.canvas-container {
  position: relative;
  display: inline-block;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
  background-color: #f5f5f5;
  background-image: 
    linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
    linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
    linear-gradient(-45deg, transparent 75%, #e0e0e0 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
}

canvas {
  display: block;
  cursor: crosshair;
  touch-action: none; /* 防止触摸事件的默认行为 */
}
</style>