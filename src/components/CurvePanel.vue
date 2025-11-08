<!-- 曲线调整面板组件 -->
<template>
  <div class="curve-panel">
    <div class="curve-canvas-container">
      <canvas
        ref="curveCanvasRef"
        class="curve-canvas"
        @mousedown="startDragging"
        @mousemove="handleDrag"
        @mouseup="stopDragging"
        @mouseleave="stopDragging"
      ></canvas>
      
      <!-- 参数显示框 -->
      <div class="parameter-box" v-if="selectedPoint !== null">
        <div class="parameter-item">
          <span>输入:</span>
          <span>{{ getCurrentChannelPoints()[selectedPoint].input }}</span>
        </div>
        <div class="parameter-item">
          <span>输出:</span>
          <span>{{ getCurrentChannelPoints()[selectedPoint].output }}</span>
        </div>
      </div>
    </div>

    <div class="channel-controls">
      <div class="channel-selector">
        <label>
          <input
            type="radio"
            v-model="currentChannel"
            value="rgb"
            :checked="currentChannel === 'rgb'"
          >
          RGB
        </label>
        <label>
          <input
            type="radio"
            v-model="currentChannel"
            value="red"
            :checked="currentChannel === 'red'"
          >
          红色
        </label>
        <label>
          <input
            type="radio"
            v-model="currentChannel"
            value="green"
            :checked="currentChannel === 'green'"
          >
          绿色
        </label>
        <label>
          <input
            type="radio"
            v-model="currentChannel"
            value="blue"
            :checked="currentChannel === 'blue'"
          >
          蓝色
        </label>
      </div>
      
      <div class="curve-presets">
        <button
          v-for="preset in presets"
          :key="preset.type"
          @click="applyPreset(preset.type)"
          class="preset-button"
        >
          {{ preset.name }}
        </button>
      </div>
      
      <div class="curve-actions">
        <button @click="resetCurve" class="action-button">重置</button>
        <button @click="applyCurve" class="action-button apply">应用</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { CurvePoint, CurveAdjustmentState } from '../types/curveType';
import { createPresetCurve, getDefaultCurveState } from '../module/curve';

const props = defineProps<{
  initialState?: CurveAdjustmentState;
}>();

const emit = defineEmits<{
  'update:curve': [CurveAdjustmentState];
  'apply': [CurveAdjustmentState];
}>();

// 状态
const curveCanvasRef = ref<HTMLCanvasElement | null>(null);
const isDragging = ref(false);
const selectedPoint = ref<number | null>(null);
const currentChannel = ref('rgb');
const curveState = ref<CurveAdjustmentState>(getDefaultCurveState());

onMounted(() => {
  if (props.initialState) {
    curveState.value = { ...props.initialState };
  }
});

// 曲线预设
const presets = [
  { type: 'linear', name: '线性' },
  { type: 's-curve', name: 'S型曲线' },
  { type: 'high-contrast', name: '高对比度' },
  { type: 'soften', name: '柔和' }
];

// 常量
const CANVAS_SIZE = 256;
const POINT_RADIUS = 4;
const GRID_SIZE = 32;

// Canvas 上下文引用
const canvasContext = ref<CanvasRenderingContext2D | null>(null);

// 初始化
onMounted(() => {
  const canvas = curveCanvasRef.value;
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      canvasContext.value = ctx;
      initializeCanvas();
      drawCurve();
    }
  }
});

// 监听通道变化
watch(currentChannel, () => {
  drawCurve();
});

// 初始化画布
function initializeCanvas() {
  const canvas = curveCanvasRef.value;
  const ctx = canvasContext.value;
  if (!canvas || !ctx) return;
  
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  
  // 设置画布样式
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  
  // 绘制网格
  ctx.strokeStyle = '#404040';
  ctx.lineWidth = 1;
  
  // 绘制水平和垂直网格线
  for (let i = 0; i <= CANVAS_SIZE; i += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, CANVAS_SIZE);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(CANVAS_SIZE, i);
    ctx.stroke();
  }
}

// 绘制曲线
function drawCurve() {
  const ctx = canvasContext.value;
  if (!ctx) return;
  
  // 清除画布并重新绘制背景
  initializeCanvas();
  
  // 获取当前通道的曲线点
  const points = getCurrentChannelPoints();
  
  // 绘制曲线
  ctx.strokeStyle = getCurrentChannelColor();
  ctx.lineWidth = 2;
  ctx.beginPath();
  
  // 使用插值计算曲线
  for (let x = 0; x < CANVAS_SIZE; x++) {
    const y = interpolateCurvePoint(points, x);
    if (x === 0) {
      ctx.moveTo(x, CANVAS_SIZE - y);
    } else {
      ctx.lineTo(x, CANVAS_SIZE - y);
    }
  }
  ctx.stroke();
  
  // 绘制控制点
  points.forEach((point, index) => {
    ctx.fillStyle = index === selectedPoint.value ? '#ffffff' : getCurrentChannelColor();
    ctx.beginPath();
    ctx.arc(point.input, CANVAS_SIZE - point.output, POINT_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  });
}

// 获取当前通道颜色
function getCurrentChannelColor(): string {
  switch (currentChannel.value) {
    case 'red': return '#ff4444';
    case 'green': return '#44ff44';
    case 'blue': return '#4444ff';
    default: return '#ffffff';
  }
}

// 获取当前通道的曲线点
function getCurrentChannelPoints(): CurvePoint[] {
  switch (currentChannel.value) {
    case 'red': return curveState.value.redCurve;
    case 'green': return curveState.value.greenCurve;
    case 'blue': return curveState.value.blueCurve;
    default: return curveState.value.redCurve; // RGB模式下显示红色通道
  }
}

// 插值计算曲线点
function interpolateCurvePoint(points: CurvePoint[], input: number): number {
  // 找到相邻的两个控制点
  let p1 = points[0];
  let p2 = points[points.length - 1];
  
  for (let i = 0; i < points.length - 1; i++) {
    if (input >= points[i].input && input <= points[i + 1].input) {
      p1 = points[i];
      p2 = points[i + 1];
      break;
    }
  }
  
  // 线性插值
  const t = (input - p1.input) / (p2.input - p1.input);
  return p1.output + t * (p2.output - p1.output);
}

// 获取相对于 Canvas 的坐标
function getCanvasCoordinates(event: MouseEvent): { x: number; y: number } | null {
  if (!curveCanvasRef.value) return null;
  
  const rect = curveCanvasRef.value.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}

// 开始拖动
function startDragging(event: MouseEvent) {
  const coords = getCanvasCoordinates(event);
  if (!coords) return;
  
  // 查找最近的控制点
  const points = getCurrentChannelPoints();
  let minDistance = Infinity;
  let nearestIndex = -1;
  
  points.forEach((point, index) => {
    const dx = point.input - coords.x;
    const dy = (CANVAS_SIZE - point.output) - coords.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < minDistance) {
      minDistance = distance;
      nearestIndex = index;
    }
  });
  
  // 无论是否点中控制点，都要记录位置
  selectedPoint.value = nearestIndex;
  isDragging.value = minDistance < POINT_RADIUS * 2;
  
  // 重绘以显示选中状态
  drawCurve();
}

// 处理拖动
function handleDrag(event: MouseEvent) {
  if (!isDragging.value || selectedPoint.value === null || !curveCanvasRef.value) return;
  
  const rect = curveCanvasRef.value.getBoundingClientRect();
  const x = Math.max(0, Math.min(CANVAS_SIZE, event.clientX - rect.left));
  const y = Math.max(0, Math.min(CANVAS_SIZE, event.clientY - rect.top));
  
  // 更新控制点位置
  const points = getCurrentChannelPoints();
  const point = points[selectedPoint.value];
  
  if (selectedPoint.value > 0 && selectedPoint.value < points.length - 1) {
    point.input = Math.max(points[selectedPoint.value - 1].input + 1,
                          Math.min(points[selectedPoint.value + 1].input - 1, x));
  }
  point.output = CANVAS_SIZE - y;
  
  // 重绘曲线
  drawCurve();
  
  // 发出更新事件
  emit('update:curve', curveState.value);
}

// 停止拖动
function stopDragging(event: MouseEvent) {
  const wasMoving = isDragging.value;
  isDragging.value = false;

  // 如果没有移动点，保持选中状态
  if (!wasMoving) return;
  
  // 如果正在拖动，则结束时取消选中
  selectedPoint.value = null;
  drawCurve();
}

// 应用预设
function applyPreset(type: string) {
  const preset = createPresetCurve(type);
  
  switch (currentChannel.value) {
    case 'red':
      curveState.value.redCurve = preset;
      break;
    case 'green':
      curveState.value.greenCurve = preset;
      break;
    case 'blue':
      curveState.value.blueCurve = preset;
      break;
    default:
      curveState.value.redCurve = preset;
      curveState.value.greenCurve = preset;
      curveState.value.blueCurve = preset;
  }
  
  drawCurve();
  emit('update:curve', curveState.value);
}

// 重置曲线
function resetCurve() {
  curveState.value = getDefaultCurveState();
  drawCurve();
  emit('update:curve', curveState.value);
}

// 应用曲线
function applyCurve() {
  emit('apply', curveState.value);
}
</script>

<style scoped>
.curve-panel {
  padding: 16px;
  background: #1e1e1e;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: relative;
}

.parameter-box {
  position: absolute;
  right: 10px;
  bottom: 10px;
  background: rgba(30, 30, 30, 0.9);
  padding: 8px;
  border-radius: 4px;
  border: 1px solid #404040;
  color: #ffffff;
  width: 100px;
  z-index: 10;
}

.parameter-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.parameter-item:last-child {
  margin-bottom: 0;
}

.curve-canvas-container {
  width: 256px;
  height: 256px;
  border: 1px solid #404040;
  position: relative;
}

.curve-canvas {
  width: 100%;
  height: 100%;
}

.channel-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.channel-selector {
  display: flex;
  gap: 12px;
  color: #ffffff;
}

.channel-selector label {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.curve-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preset-button {
  padding: 6px 12px;
  background: #2c2c2c;
  border: 1px solid #404040;
  color: #ffffff;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.preset-button:hover {
  background: #363636;
}

.curve-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.action-button {
  padding: 6px 16px;
  background: #2c2c2c;
  border: 1px solid #404040;
  color: #ffffff;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-button:hover {
  background: #363636;
}

.action-button.apply {
  background: #4285f4;
  border-color: #4285f4;
}

.action-button.apply:hover {
  background: #3367d6;
}
</style>