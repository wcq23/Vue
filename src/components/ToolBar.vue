<template>
  <div class="toolbar">
    <!-- 绘图工具 -->
    <div class="tool-group">
      <h3 class="tool-group-title">绘图工具</h3>
      <div class="tool-items">
        <div
          v-for="tool in drawingTools"
          :key="tool.value"
          :class="['tool-item', { active: currentTool === tool.value }]"
          @click="selectTool(tool.value)"
          :title="tool.label"
        >
          <div class="tool-icon">{{ getToolIcon(tool.value) }}</div>
          <div class="tool-label">{{ tool.label }}</div>
        </div>
      </div>
    </div>

    <!-- 编辑工具 -->
    <div class="tool-group">
      <h3 class="tool-group-title">编辑工具</h3>
      <div class="tool-items">
        <div
          v-for="tool in editTools"
          :key="tool.value"
          :class="['tool-item', { active: currentTool === tool.value }]"
          @click="selectTool(tool.value)"
          :title="tool.label"
        >
          <div class="tool-icon">{{ getToolIcon(tool.value) }}</div>
          <div class="tool-label">{{ tool.label }}</div>
        </div>
      </div>
    </div>

    <!-- 调整工具 -->
    <div class="tool-group">
      <h3 class="tool-group-title">调整工具</h3>
      <div class="tool-items">
        <div
          v-for="tool in adjustmentTools"
          :key="tool.value"
          :class="['tool-item', { active: currentTool === tool.value }]"
          @click="selectTool(tool.value)"
          :title="tool.label"
        >
          <div class="tool-icon">{{ getToolIcon(tool.value) }}</div>
          <div class="tool-label">{{ tool.label }}</div>
        </div>
      </div>
    </div>

    <!-- 一键操作 -->
    <div class="tool-group">
      <h3 class="tool-group-title">一键操作</h3>
      <div class="tool-items">
        <div
          v-for="tool in oneClickTools"
          :key="tool.value"
          :class="[
            'tool-item', 
            { active: currentTool === tool.value },
            { 'flip-tool': tool.value === OneClickActionToolType.FLIP_HORIZONTAL || tool.value === OneClickActionToolType.FLIP_VERTICAL }
          ]"
          @click="selectTool(tool.value)"
          :title="tool.label"
        >
          <div :class="['tool-icon', { 'flip-tool-icon': tool.value === OneClickActionToolType.FLIP_HORIZONTAL || tool.value === OneClickActionToolType.FLIP_VERTICAL }]">{{ getToolIcon(tool.value) }}</div>
          <div class="tool-label">{{ tool.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import {
  DrawingToolType,
  EditToolType,
  AdjustmentToolType,
  OneClickActionToolType,
  ToolType,
  getToolDisplayName
} from '../types/toolType';
import { toolManager } from '../module/tools';
import { usePropertyStore } from '../store/propertyStore';

const emit = defineEmits<{
  toolSelected: [tool: ToolType];
}>();

const propertyStore = usePropertyStore();
const currentTool = ref<ToolType | null>(null);

// 工具列表
const drawingTools = [
  { value: DrawingToolType.BRUSH, label: getToolDisplayName(DrawingToolType.BRUSH) },
  { value: DrawingToolType.ERASER, label: getToolDisplayName(DrawingToolType.ERASER) },
];

const editTools = [
  { value: EditToolType.CROP, label: getToolDisplayName(EditToolType.CROP) },
  { value: EditToolType.WATERMARK, label: getToolDisplayName(EditToolType.WATERMARK) },
];

const adjustmentTools = [
  { value: AdjustmentToolType.BRIGHTNESS, label: getToolDisplayName(AdjustmentToolType.BRIGHTNESS) },
  { value: AdjustmentToolType.CONTRAST, label: getToolDisplayName(AdjustmentToolType.CONTRAST) },
  { value: AdjustmentToolType.SATURATION, label: getToolDisplayName(AdjustmentToolType.SATURATION) },
  { value: AdjustmentToolType.HSL, label: getToolDisplayName(AdjustmentToolType.HSL) },
  { value: AdjustmentToolType.CURVE, label: getToolDisplayName(AdjustmentToolType.CURVE) },
  { value: AdjustmentToolType.TONE_MAPPING, label: getToolDisplayName(AdjustmentToolType.TONE_MAPPING) },
];

const oneClickTools = [
  { value: OneClickActionToolType.BEAUTIFY, label: getToolDisplayName(OneClickActionToolType.BEAUTIFY) },
  { value: OneClickActionToolType.GRAYSCALE, label: getToolDisplayName(OneClickActionToolType.GRAYSCALE) },
  { value: OneClickActionToolType.INVERT, label: getToolDisplayName(OneClickActionToolType.INVERT) },
  { value: OneClickActionToolType.FLIP_HORIZONTAL, label: getToolDisplayName(OneClickActionToolType.FLIP_HORIZONTAL) },
  { value: OneClickActionToolType.FLIP_VERTICAL, label: getToolDisplayName(OneClickActionToolType.FLIP_VERTICAL) },
  { value: OneClickActionToolType.ROTATE_LEFT, label: getToolDisplayName(OneClickActionToolType.ROTATE_LEFT) },
  { value: OneClickActionToolType.ROTATE_RIGHT, label: getToolDisplayName(OneClickActionToolType.ROTATE_RIGHT) },
];

/**
 * 选择工具
 */
function selectTool(tool: ToolType) {
  currentTool.value = tool;
  toolManager.setTool(tool);
  emit('toolSelected', tool);
}

/**
 * 获取工具图标
 */
function getToolIcon(tool: ToolType): string {
  const iconMap: Record<ToolType, string> = {
    [DrawingToolType.BRUSH]: '🖌️',
    [DrawingToolType.ERASER]: '🧽',
    [EditToolType.CROP]: '✂️',
    [EditToolType.WATERMARK]: '©️',
    [AdjustmentToolType.BRIGHTNESS]: '☀️',
    [AdjustmentToolType.CONTRAST]: '🔳',
    [AdjustmentToolType.SATURATION]: '🌈',
    [AdjustmentToolType.HSL]: '🎨',
    [AdjustmentToolType.CURVE]: '📈',
    [AdjustmentToolType.TONE_MAPPING]: '🎬',
    [OneClickActionToolType.BEAUTIFY]: '✨',
    [OneClickActionToolType.GRAYSCALE]: '⚫',
    [OneClickActionToolType.INVERT]: '🔄',
    [OneClickActionToolType.FLIP_HORIZONTAL]: '◀️▶️',
    [OneClickActionToolType.FLIP_VERTICAL]: '🔼🔽',
    [OneClickActionToolType.ROTATE_LEFT]: '↩️',
    [OneClickActionToolType.ROTATE_RIGHT]: '↪️',
  };
  return iconMap[tool] || '❓';
}

/**
 * 组件挂载时初始化
 */
onMounted(() => {
  // 默认选择画笔工具
  if (drawingTools.length > 0) {
    selectTool(drawingTools[0].value);
  }
});
</script>

<style scoped>
.toolbar {
  padding: 16px;
  background-color: #f8f9fa;
  border-right: 1px solid #e0e0e0;
  height: 100%;
  overflow-y: auto;
}

.tool-group {
  margin-bottom: 24px;
}

.tool-group-title {
  font-size: 14px;
  font-weight: 600;
  color: #666;
  margin: 0 0 16px 0; /* 增加与下方工具项的间距 */
  padding: 0 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.tool-items {
  display: flex;
  flex-direction: column;
  gap: 4px; /* 减小工具项之间的间距 */
}

.tool-item {
  display: flex;
  align-items: center;
  padding: 8px 10px; /* 减小内边距 */
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  min-height: 40px; /* 减小最小高度 */
}

.tool-item:hover {
  background-color: #e9ecef;
  transform: translateX(4px);
}

.tool-item.active {
  background-color: #4285f4;
  color: white;
}

.tool-icon {
  font-size: 18px;
  margin-right: 8px; /* 减小图标和文字之间的间距 */
  width: 24px; /* 减小图标区域宽度 */
  text-align: center;
  flex-shrink: 0;
}

/* 保持翻转按钮的间距不变 */
.flip-tool {
  padding: 12px 12px; /* 保持原始内边距 */
  min-height: 48px; /* 保持原始最小高度 */
}

.flip-tool-icon {
  margin-right: 16px; /* 保持原始图标间距 */
  width: 28px; /* 保持原始图标宽度 */
}

.tool-label {
  font-size: 14px;
  font-weight: 500;
  flex: 1; /* 让文字占据剩余空间 */
}

/* 滚动条样式 */
.toolbar::-webkit-scrollbar {
  width: 6px;
}

.toolbar::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.toolbar::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.toolbar::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>