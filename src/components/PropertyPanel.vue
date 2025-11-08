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
          v-model="propertyStore.selectedColor"
          class="property-color-input"
        />
        <span class="property-value">{{ propertyStore.selectedColor }}</span>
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
          min="30"
          max="70"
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
          min="-50"
          max="50"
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
    
    <!-- HSL调整属性 -->
    <div v-if="currentTool === AdjustmentToolType.HSL" class="property-section">
      <div class="property-item">
        <label class="property-label">色相 (Hue)</label>
        <input
          type="range"
          v-model.number="hslValue.hue"
          min="0"
          max="180"
          step="1"
          class="property-slider"
          @input="applyHSL"
        />
        <span class="property-value">{{ hslValue.hue }}</span>
      </div>
      <div class="property-item">
        <label class="property-label">饱和度 (Saturation)</label>
        <input
          type="range"
          v-model.number="hslValue.saturation"
          min="-50"
          max="50"
          step="1"
          class="property-slider"
          @input="applyHSL"
        />
        <span class="property-value">{{ hslValue.saturation }}</span>
      </div>
      <div class="property-item">
        <label class="property-label">亮度 (Lightness)</label>
        <input
          type="range"
          v-model.number="hslValue.lightness"
          min="-50"
          max="50"
          step="1"
          class="property-slider"
          @input="applyHSL"
        />
        <span class="property-value">{{ hslValue.lightness }}</span>
      </div>
      <div class="property-actions">
        <button @click="resetHSL" class="property-button">重置</button>
      </div>
    </div>
    
    <!-- 曲线调整属性 -->
    <div v-if="currentTool === AdjustmentToolType.CURVE" class="property-section">
      <CurvePanel
        :initialState="propertyStore.curveAdjustment"
        @update:curve="updateCurve"
        @apply="applyCurve"
      />
    </div>
    
    <!-- 旋转工具属性 -->
    <div v-if="currentTool === OneClickActionToolType.ROTATE_LEFT || currentTool === OneClickActionToolType.ROTATE_RIGHT" class="property-section">
      <h3 class="tool-description">{{ currentTool === OneClickActionToolType.ROTATE_LEFT ? '左旋90°' : '右旋90°' }}</h3>
      <p class="tool-description-text">点击下方按钮确认执行此操作。</p>
      <div class="property-actions centered">
        <button 
          @click="executeRotate" 
          class="property-button primary"
        >
          确认
        </button>
      </div>
    </div>

    <!-- 翻转工具属性 -->
    <div v-if="currentTool === OneClickActionToolType.FLIP_HORIZONTAL || currentTool === OneClickActionToolType.FLIP_VERTICAL" class="property-section">
      <h3 class="tool-description">{{ currentTool === OneClickActionToolType.FLIP_HORIZONTAL ? '水平翻转' : '垂直翻转' }}</h3>
      <p class="tool-description-text">点击下方按钮确认执行此操作。</p>
      <div class="property-actions centered">
        <button 
          @click="executeFlip" 
          class="property-button primary"
        >
          确认
        </button>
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
    
    <!-- 灰度工具属性 -->
    <div v-if="currentTool === OneClickActionToolType.GRAYSCALE" class="property-section">
      <h3 class="tool-description">灰度处理</h3>
      <p class="tool-description-text">点击下方按钮确认执行灰度处理操作。</p>
      <div class="property-actions centered">
        <button 
          @click="executeGrayscale" 
          class="property-button primary"
        >
          确认
        </button>
      </div>
    </div>

    <!-- 反相工具属性 -->
    <div v-if="currentTool === OneClickActionToolType.INVERT" class="property-section">
      <h3 class="tool-description">反相处理</h3>
      <p class="tool-description-text">点击下方按钮确认执行反相操作。</p>
      <div class="property-actions centered">
        <button 
          @click="executeInvert" 
          class="property-button primary"
        >
          确认
        </button>
      </div>
    </div>
    
    <!-- 色调映射工具属性 -->
    <div v-if="currentTool === AdjustmentToolType.TONE_MAPPING" class="property-section">
      <h3 class="tool-description">色调映射</h3>
      <div class="property-item">
        <label class="property-label">映射类型</label>
        <select v-model="toneMappingConfig.type" class="property-select" @change="updateToneMappingType(toneMappingConfig.type)">
          <template v-for="option in toneMappingTypeOptions" :key="option.value">
            <option :value="option.value">{{ option.label }}</option>
          </template>
        </select>
      </div>
      
      <!-- Reinhard 参数 -->
      <template v-if="toneMappingConfig.type === ToneMappingType.Reinhard">
        <div class="property-item">
          <label class="property-label">暗区亮度 (a)</label>
          <input
            type="range"
            v-model.number="toneMappingConfig.params.a"
            min="0.01"
            max="0.5"
            step="0.01"
            class="property-slider"
            @input="applyToneMapping"
          />
          <span class="property-value">{{ (toneMappingConfig.params.a * 100).toFixed(0) }}%</span>
        </div>
        <div class="property-item">
          <label class="property-label">最大亮度</label>
          <input
            type="range"
            v-model.number="toneMappingConfig.params.maxLuminance"
            min="0.5"
            max="2.0"
            step="0.1"
            class="property-slider"
            @input="applyToneMapping"
          />
          <span class="property-value">{{ toneMappingConfig.params.maxLuminance.toFixed(1) }}</span>
        </div>
      </template>
      
      <!-- ACES 参数 -->
      <template v-else-if="toneMappingConfig.type === ToneMappingType.ACES">
        <div class="property-item">
          <label class="property-label">曝光</label>
          <input
            type="range"
            v-model.number="toneMappingConfig.params.exposure"
            min="0.5"
            max="1.5"
            step="0.05"
            class="property-slider"
            @input="applyToneMapping"
          />
          <span class="property-value">{{ toneMappingConfig.params.exposure.toFixed(1) }}</span>
        </div>
        <div class="property-item">
          <label class="property-label">对比度</label>
          <input
            type="range"
            v-model.number="toneMappingConfig.params.contrast"
            min="0.5"
            max="2.0"
            step="0.05"
            class="property-slider"
            @input="applyToneMapping"
          />
          <span class="property-value">{{ (toneMappingConfig.params.contrast * 100).toFixed(0) }}%</span>
        </div>
      </template>
      
      <!-- Filmic 参数 -->
      <template v-else-if="toneMappingConfig.type === ToneMappingType.Filmic">
        <div class="property-item">
          <label class="property-label">对比度</label>
          <input
            type="range"
            v-model.number="toneMappingConfig.params.contrast"
            min="0.5"
            max="2.0"
            step="0.05"
            class="property-slider"
            @input="applyToneMapping"
          />
          <span class="property-value">{{ (toneMappingConfig.params.contrast * 100).toFixed(0) }}%</span>
        </div>
        <div class="property-item">
          <label class="property-label">肩部强度</label>
          <input
            type="range"
            v-model.number="toneMappingConfig.params.shoulderStrength"
            min="0"
            max="0.5"
            step="0.01"
            class="property-slider"
            @input="applyToneMapping"
          />
          <span class="property-value">{{ (toneMappingConfig.params.shoulderStrength * 100).toFixed(0) }}%</span>
        </div>
        <div class="property-item">
          <label class="property-label">中间调对比度</label>
          <input
            type="range"
            v-model.number="toneMappingConfig.params.midtoneContrast"
            min="0"
            max="0.5"
            step="0.01"
            class="property-slider"
            @input="applyToneMapping"
          />
          <span class="property-value">{{ (toneMappingConfig.params.midtoneContrast * 100).toFixed(0) }}%</span>
        </div>
        <div class="property-item">
          <label class="property-label">黑色强度</label>
          <input
            type="range"
            v-model.number="toneMappingConfig.params.blacksStrength"
            min="0"
            max="0.5"
            step="0.01"
            class="property-slider"
            @input="applyToneMapping"
          />
          <span class="property-value">{{ (toneMappingConfig.params.blacksStrength * 100).toFixed(0) }}%</span>
        </div>
      </template>
      
      <div class="property-actions">
        <button @click="resetToneMapping" class="property-button">重置</button>
      </div>
    </div>

    <!-- 裁剪工具属性 -->
    <div v-if="currentTool === EditToolType.CROP" class="property-section">
      <h3 class="tool-description">裁剪工具</h3>
      <p class="tool-description-text">拖动裁剪框或控制点调整裁剪区域</p>
      
      <div class="property-item">
        <label class="property-label">裁剪尺寸</label>
        <div class="property-size-info">
          <span class="property-value">{{ cropSize.width }} × {{ cropSize.height }} px</span>
        </div>
      </div>
      
      <div class="property-actions">
        <button @click="resetCropSelection" class="property-button">重置选择框</button>
        <button @click="cancelCrop" class="property-button">取消</button>
        <button @click="confirmCrop" class="property-button primary">应用裁剪</button>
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
import { CurveAdjustmentState } from '../types/curveType';
import { ToneMappingConfig, ToneMappingType } from '../types/toneMappingConfigType';
import { getToneMappingTypeOptions } from '../module/toneMapping';
import { CropArea } from '../types/cropAreaType';
import CurvePanel from './CurvePanel.vue';

const props = defineProps<{
  currentTool: ToolType;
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
// 曲线相关变量
const curveChannel = ref('RGB');
const curveInput = ref(128);
const curveOutput = ref(128);
// 色调映射相关变量
  const toneMappingConfig = ref<ToneMappingConfig>({
  type: ToneMappingType.Reinhard,
  params: {
    a: 0.1,
    maxLuminance: 1.0
  }
});
const toneMappingTypeOptions = getToneMappingTypeOptions();

// 裁剪相关变量
const cropSize = ref({ width: 0, height: 0 });

/**
 * 当前工具名称
 */
const currentToolName = computed(() => {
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
    return isDrawingTool.value || 
           props.currentTool === AdjustmentToolType.BRIGHTNESS ||
           props.currentTool === AdjustmentToolType.CONTRAST ||
           props.currentTool === AdjustmentToolType.SATURATION ||
           props.currentTool === AdjustmentToolType.HSL ||
           props.currentTool === AdjustmentToolType.CURVE ||
           props.currentTool === AdjustmentToolType.TONE_MAPPING ||
           props.currentTool === EditToolType.WATERMARK ||
           props.currentTool === EditToolType.CROP ||
           props.currentTool === OneClickActionToolType.BEAUTIFY ||
           props.currentTool === OneClickActionToolType.GRAYSCALE ||
           props.currentTool === OneClickActionToolType.INVERT ||
           props.currentTool === OneClickActionToolType.FLIP_HORIZONTAL ||
           props.currentTool === OneClickActionToolType.FLIP_VERTICAL ||
           props.currentTool === OneClickActionToolType.ROTATE_LEFT ||
           props.currentTool === OneClickActionToolType.ROTATE_RIGHT;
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
   * 应用HSL调整
   */
  function applyHSL() {
    toolManager.adjustHSL(hslValue.value);
  }
  
  /**
   * 重置HSL
   */
  function resetHSL() {
    hslValue.value = { hue: 0, saturation: 0, lightness: 0 };
    toolManager.adjustHSL(hslValue.value);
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
   * 应用曲线调整
   */
function applyCurve(state: CurveAdjustmentState) {
  toolManager.applyCurve(state);
}
  
  /**
   * 执行旋转操作
   */
  function executeRotate() {
    if (props.currentTool === OneClickActionToolType.ROTATE_LEFT) {
      toolManager.rotateImage(-90);
    } else if (props.currentTool === OneClickActionToolType.ROTATE_RIGHT) {
      toolManager.rotateImage(90);
    }
  }

  /**
   * 执行翻转操作
   */
  function executeFlip() {
    if (props.currentTool === OneClickActionToolType.FLIP_HORIZONTAL) {
      toolManager.flipImageHorizontal();
    } else if (props.currentTool === OneClickActionToolType.FLIP_VERTICAL) {
      toolManager.flipImageVertical();
    }
  }

  /**
   * 执行灰度处理操作
   */
  function executeGrayscale() {
    toolManager.applyGrayscale();
  }

  /**
   * 执行反相操作
   */
  function executeInvert() {
    toolManager.applyInvert();
  }

  /**
   * 重置曲线
   */
  function resetCurve() {
    curveChannel.value = 'RGB';
    curveInput.value = 128;
    curveOutput.value = 128;
    
    // 创建默认的曲线状态
    const defaultCurveState = {
      redCurve: [{ input: 0, output: 0 }, { input: 128, output: 128 }, { input: 255, output: 255 }],
      greenCurve: [{ input: 0, output: 0 }, { input: 128, output: 128 }, { input: 255, output: 255 }],
      blueCurve: [{ input: 0, output: 0 }, { input: 128, output: 128 }, { input: 255, output: 255 }]
    };
    
    // 更新propertyStore中的曲线状态
    propertyStore.curveAdjustment = defaultCurveState;
    
    // 应用默认曲线
    toolManager.applyCurve(defaultCurveState);
  }
  
  /**
   * 应用色调映射
   */
  function applyToneMapping() {
    toolManager.applyToneMapping(toneMappingConfig.value);
  }
  
  /**
   * 重置色调映射
   */
  function resetToneMapping() {
    propertyStore.setToneMappingType(ToneMappingType.Reinhard);
    toneMappingConfig.value = {
      type: ToneMappingType.Reinhard,
      params: {
        a: 0.1,
        maxLuminance: 1.0
      }
    };
    applyToneMapping();
  }
  
  /**
   * 更新色调映射类型
   */
  function updateToneMappingType(type: ToneMappingType) {
    propertyStore.setToneMappingType(type);
    toneMappingConfig.value.type = type;
    // 根据类型设置默认参数
    switch (type) {
      case ToneMappingType.Reinhard:
        toneMappingConfig.value.params = { a: 0.1, maxLuminance: 1.0 };
        break;
      case ToneMappingType.ACES:
        toneMappingConfig.value.params = { exposure: 1.0, contrast: 1.0 };
        break;
      case ToneMappingType.Filmic:
        toneMappingConfig.value.params = { 
          contrast: 1.0, 
          shoulderStrength: 0.1, 
          midtoneContrast: 0.2, 
          blacksStrength: 0.05 
        };
        break;
    }
    applyToneMapping();
  }
  
  /**
   * 重置裁剪选择框到全屏
   */
  function resetCropSelection() {
    // 通过toolManager重置裁剪选择框
    toolManager.resetCropSelection();
  }
  
  /**
   * 取消裁剪操作
   */
  function cancelCrop() {
    toolManager.cancelCrop();
  }
  
  /**
   * 确认裁剪操作
   */
  function confirmCrop() {
    // 获取当前裁剪区域并应用裁剪
    const currentCropArea = propertyStore.cropArea;
    if (currentCropArea) {
      toolManager.cropImage(currentCropArea);
    }
  }

// 监听当前工具变化
watch(
  () => props.currentTool,
  (newTool) => {
    console.log('Tool changed to:', newTool);
    // 根据新工具重置相应的参数
    if (newTool === AdjustmentToolType.BRIGHTNESS) {
      brightnessValue.value = propertyStore.brightness;
    } else if (newTool === AdjustmentToolType.CONTRAST) {
      contrastValue.value = propertyStore.contrast;
    } else if (newTool === AdjustmentToolType.SATURATION) {
      saturationValue.value = propertyStore.saturation;
    } else if (newTool === AdjustmentToolType.HSL) {
      hslValue.value = { ...propertyStore.hsl };
    } else if (newTool === EditToolType.WATERMARK) {
      watermarkOptions.value = { ...propertyStore.watermarkOption };
    } else if (newTool === OneClickActionToolType.BEAUTIFY) {
      beautifyParams.value = getDefaultBeautifyParams();
    } else if (newTool === AdjustmentToolType.CURVE) {
      // 曲线工具初始化
      curveChannel.value = 'RGB';
      curveInput.value = 128;
      curveOutput.value = 128;
    } else if (newTool === EditToolType.CROP) {
      // 裁剪工具初始化
      const currentCropArea = propertyStore.cropArea;
      if (currentCropArea) {
        cropSize.value = {
          width: currentCropArea.width,
          height: currentCropArea.height
        };
      }
    } else if (newTool === AdjustmentToolType.TONE_MAPPING) {
      // 色调映射工具初始化
      toneMappingConfig.value = { ...propertyStore.toneMappingConfig };
    }
    
    // 应用相应的工具到toolManager
    if (newTool) {
      toolManager.setTool(newTool);
    }
  },
  { immediate: true }
);

  // 组件挂载时初始化
onMounted(() => {
  // 确保当前工具有效
  if (props.currentTool) {
    toolManager.setTool(props.currentTool);
  }
});

// 更新曲线
function updateCurve(state: CurveAdjustmentState) {
  propertyStore.curveAdjustment = state;
  toolManager.applyCurve(state);
}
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
  appearance: none;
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

.property-input-small {
  width: 80px;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  text-align: center;
}

.property-value-input {
  display: flex;
  justify-content: flex-start;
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

.tool-description {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.tool-description-text {
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
  line-height: 1.5;
}

.property-actions.centered {
  display: flex;
  justify-content: center;
  align-items: center;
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