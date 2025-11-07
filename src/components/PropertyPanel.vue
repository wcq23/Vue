<template>
  <div class="property-panel">
    <h2 class="panel-title">{{ currentToolName }}</h2>
    
    <!-- 绘图工具属性 -->
    <div v-if="isDrawingTool" class="property-section">
      <!-- 画笔大小 -->
      <div class="property-item">
        <label class="property-label">画笔大小</label>
        <input
          type="range"
          v-model.number="propertyStore.brushSize"
          min="1"
          max="100"
          step="1"
          class="property-slider"
        />
        <span class="property-value">{{ propertyStore.brushSize }}px</span>
      </div>
      
      <!-- 画笔颜色 -->
      <div class="property-item">
        <label class="property-label">画笔颜色</label>
        <input
          type="color"
          v-model="propertyStore.brushColor"
          class="property-color-input"
        />
        <span class="property-value">{{ propertyStore.brushColor }}</span>
      </div>
      
      <!-- 不透明度 -->
      <div class="property-item">
        <label class="property-label">不透明度</label>
        <input
          type="range"
          v-model.number="propertyStore.opacity"
          min="1"
          max="100"
          step="1"
          class="property-slider"
        />
        <span class="property-value">{{ propertyStore.opacity }}%</span>
      </div>
    </div>
    
    <!-- 亮度调整属性 -->
    <div v-if="currentTool === AdjustmentToolType.BRIGHTNESS" class="property-section">
      <div class="property-item">
        <label class="property-label">亮度</label>
        <input
          type="range"
          v-model.number="brightnessValue"
          min="0"
          max="100"
          step="1"
          class="property-slider"
          @input="applyBrightness"
        />
        <span class="property-value">{{ brightnessValue }}</span>
      </div>
      <div class="property-actions">
        <button @click="resetBrightness" class="property-button">重置</button>
      </div>
    </div>
    
    <!-- 对比度调整属性 -->
    <div v-if="currentTool === AdjustmentToolType.CONTRAST" class="property-section">
      <div class="property-item">
        <label class="property-label">对比度</label>
        <input
          type="range"
          v-model.number="contrastValue"
          min="-100"
          max="100"
          step="1"
          class="property-slider"
          @input="applyContrast"
        />
        <span class="property-value">{{ contrastValue }}</span>
      </div>
      <div class="property-actions">
        <button @click="resetContrast" class="property-button">重置</button>
      </div>
    </div>
    
    <!-- 饱和度调整属性 -->
    <div v-if="currentTool === AdjustmentToolType.SATURATION" class="property-section">
      <div class="property-item">
        <label class="property-label">饱和度</label>
        <input
          type="range"
          v-model.number="saturationValue"
          min="-100"
          max="100"
          step="1"
          class="property-slider"
          @input="applySaturation"
        />
        <span class="property-value">{{ saturationValue }}</span>
      </div>
      <div class="property-actions">
        <button @click="resetSaturation" class="property-button">重置</button>
      </div>
    </div>
    
    <!-- 美颜属性 -->
    <div v-if="currentTool === OneClickActionToolType.BEAUTIFY" class="property-section">
      <div class="property-item">
        <label class="property-label">磨皮强度</label>
        <input
          type="range"
          v-model.number="beautifyParams.smoothStrength"
          min="0"
          max="100"
          step="1"
          class="property-slider"
        />
        <span class="property-value">{{ beautifyParams.smoothStrength }}%</span>
      </div>
      <div class="property-item">
        <label class="property-label">亮度</label>
        <input
          type="range"
          v-model.number="beautifyParams.brightness"
          min="-50"
          max="50"
          step="1"
          class="property-slider"
        />
        <span class="property-value">{{ beautifyParams.brightness }}</span>
      </div>
      <div class="property-item">
        <label class="property-label">对比度</label>
        <input
          type="range"
          v-model.number="beautifyParams.contrast"
          min="-50"
          max="50"
          step="1"
          class="property-slider"
        />
        <span class="property-value">{{ beautifyParams.contrast }}</span>
      </div>
      <div class="property-item">
        <label class="property-label">肤色调整</label>
        <input
          type="range"
          v-model.number="beautifyParams.skinTone"
          min="-50"
          max="50"
          step="1"
          class="property-slider"
        />
        <span class="property-value">{{ beautifyParams.skinTone }}</span>
      </div>
      <div class="property-actions">
        <button @click="applyBeautify" class="property-button primary">应用美颜</button>
        <button @click="resetBeautify" class="property-button">重置</button>
      </div>
    </div>
    
    <!-- 水印属性 -->
    <div v-if="currentTool === EditToolType.WATERMARK" class="property-section">
      <div class="property-item">
        <label class="property-label">水印文本</label>
        <input
          type="text"
          v-model="watermarkOptions.text"
          class="property-input"
          placeholder="输入水印文本"
        />
      </div>
      <div class="property-item">
        <label class="property-label">字体大小</label>
        <input
          type="range"
          v-model.number="watermarkOptions.fontSize"
          min="10"
          max="100"
          step="1"
          class="property-slider"
        />
        <span class="property-value">{{ watermarkOptions.fontSize }}px</span>
      </div>
      <div class="property-item">
        <label class="property-label">颜色</label>
        <input
          type="color"
          v-model="watermarkOptions.color"
          class="property-color-input"
        />
      </div>
      <div class="property-item">
        <label class="property-label">透明度</label>
        <input
          type="range"
          v-model.number="watermarkOptions.opacity"
          min="1"
          max="100"
          step="1"
          class="property-slider"
        />
        <span class="property-value">{{ watermarkOptions.opacity }}%</span>
      </div>
      <div class="property-item">
        <label class="property-label">位置</label>
        <select v-model="watermarkOptions.position" class="property-select">
          <option value="top-left">左上角</option>
          <option value="top-center">上中</option>
          <option value="top-right">右上角</option>
          <option value="middle-left">左中</option>
          <option value="middle-center">中间</option>
          <option value="middle-right">右中</option>
          <option value="bottom-left">左下角</option>
          <option value="bottom-center">下中</option>
          <option value="bottom-right">右下角</option>
        </select>
      </div>
      <div class="property-actions">
        <button @click="addWatermark" class="property-button primary">添加水印</button>
      </div>
    </div>
    
    <!-- 通用提示 -->
    <div v-if="!hasPropertyOptions" class="property-section empty">
      <p class="empty-text">选择工具后在此处调整参数</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import {
  DrawingToolType,
  EditToolType,
  AdjustmentToolType,
  OneClickActionToolType,
  ToolType,
  getToolDisplayName
} from '../types/toolType';
import { usePropertyStore } from '../store/propertyStore';
import { toolManager } from '../module/tools';
import { HSL } from '../types/HSLType';
import { WatermarkOptions, getDefaultWatermarkOptions } from '../types/watermarkType';
import { BeautifyParams, getDefaultBeautifyParams } from '../types/beautifyType';

const props = defineProps<{
  currentTool: ToolType | null;
}>();

const propertyStore = usePropertyStore();

// 亮度调整值
const brightnessValue = ref(50);
// 对比度调整值
const contrastValue = ref(0);
// 饱和度调整值
const saturationValue = ref(0);
// HSL调整值
const hslValue = ref<HSL>({ hue: 0, saturation: 0, lightness: 0 });
// 水印选项
const watermarkOptions = ref<WatermarkOptions>(getDefaultWatermarkOptions());
// 美颜参数
const beautifyParams = ref<BeautifyParams>(getDefaultBeautifyParams());

/**
 * 当前工具名称
 */
const currentToolName = computed(() => {
  if (!props.currentTool) return '无工具选中';
  return getToolDisplayName(props.currentTool);
});

/**
 * 是否为绘图工具
 */
const isDrawingTool = computed(() => {
  return props.currentTool === DrawingToolType.BRUSH || 
         props.currentTool === DrawingToolType.ERASER;
});

/**
 * 是否有属性选项
 */
const hasPropertyOptions = computed(() => {
  if (!props.currentTool) return false;
  
  return isDrawingTool.value || 
         props.currentTool === AdjustmentToolType.BRIGHTNESS ||
         props.currentTool === AdjustmentToolType.CONTRAST ||
         props.currentTool === AdjustmentToolType.SATURATION ||
         props.currentTool === AdjustmentToolType.HSL ||
         props.currentTool === EditToolType.WATERMARK ||
         props.currentTool === OneClickActionToolType.BEAUTIFY;
});

/**
 * 应用亮度调整
 */
function applyBrightness() {
  toolManager.adjustBrightness(brightnessValue.value);
}

/**
 * 重置亮度
 */
function resetBrightness() {
  brightnessValue.value = 50;
  toolManager.adjustBrightness(50);
}

/**
 * 应用对比度调整
 */
function applyContrast() {
  toolManager.adjustContrast(contrastValue.value);
}

/**
 * 重置对比度
 */
function resetContrast() {
  contrastValue.value = 0;
  toolManager.adjustContrast(0);
}

/**
 * 应用饱和度调整
 */
function applySaturation() {
  toolManager.adjustSaturation(saturationValue.value);
}

/**
 * 重置饱和度
 */
function resetSaturation() {
  saturationValue.value = 0;
  toolManager.adjustSaturation(0);
}

/**
 * 应用美颜效果
 */
function applyBeautify() {
  toolManager.applyBeautify(beautifyParams.value);
}

/**
 * 重置美颜参数
 */
function resetBeautify() {
  beautifyParams.value = getDefaultBeautifyParams();
}

/**
 * 添加水印
 */
function addWatermark() {
  toolManager.addWatermark(watermarkOptions.value);
}

/**
 * 监听工具切换，重置参数
 */
watch(
  () => props.currentTool,
  () => {
    // 重置参数
    brightnessValue.value = 50;
    contrastValue.value = 0;
    saturationValue.value = 0;
    hslValue.value = { hue: 0, saturation: 0, lightness: 0 };
  }
);
</script>

<style scoped>
.property-panel {
  padding: 20px;
  background-color: #f8f9fa;
  border-left: 1px solid #e0e0e0;
  height: 100%;
  overflow-y: auto;
}

.panel-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px 0;
  padding-bottom: 10px;
  border-bottom: 2px solid #4285f4;
}

.property-section {
  margin-bottom: 24px;
}

.property-item {
  margin-bottom: 16px;
}

.property-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  margin-bottom: 8px;
}

.property-slider {
  width: 100%;
  margin-right: 12px;
  -webkit-appearance: none;
  height: 6px;
  border-radius: 3px;
  background: #ddd;
  outline: none;
}

.property-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #4285f4;
  cursor: pointer;
}

.property-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #4285f4;
  cursor: pointer;
  border: none;
}

.property-input,
.property-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.property-color-input {
  width: 50px;
  height: 32px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 12px;
}

.property-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.property-actions {
  display: flex;
  gap: 8px;
  margin-top: 20px;
}

.property-button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  color: #333;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.property-button:hover {
  background-color: #f0f0f0;
}

.property-button.primary {
  background-color: #4285f4;
  color: white;
  border-color: #4285f4;
}

.property-button.primary:hover {
  background-color: #3367d6;
}

.empty {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: #999;
}

.empty-text {
  font-size: 14px;
  text-align: center;
}

/* 滚动条样式 */
.property-panel::-webkit-scrollbar {
  width: 6px;
}

.property-panel::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.property-panel::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.property-panel::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>