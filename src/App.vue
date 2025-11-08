<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <header class="app-header">
      <div class="header-content">
        <h1 class="app-title">
          <span class="logo">PS</span>
          <span class="subtitle">图片编辑器</span>
        </h1>
        
        <div class="header-actions">
          <!-- 撤销/重做按钮 -->
          <button 
            @click="handleUndo" 
            class="action-button"
            :disabled="!canUndo"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.8l-1.4 1.42c-2.54-1.44-4.1-4.1-4.1-6.92 0-3.31 2.69-6 6-6s6 2.69 6 6c0 1.66-.69 3.14-1.76 4.22L17 11.5v7.5h-2v-6.14z"/>
            </svg>
            撤销
          </button>
          
          <button 
            @click="handleRedo" 
            class="action-button"
            :disabled="!canRedo"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.4 10.6C16.55 8.74 14.15 8 12 8c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11.5v-5h2v6.28l1.8-1.78z"/>
            </svg>
            重做
          </button>
          
          <!-- 分割线 -->
          <div class="separator"></div>
          
          <!-- 导入/导出按钮 -->
          <label class="action-button file-input-label">
            <input 
              type="file" 
              ref="fileInput"
              accept="image/*"
              @change="handleFileUpload"
              style="display: none"
            />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/>
            </svg>
            打开图片
          </label>
          
          <button @click="handleSaveAs" class="action-button">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/>
            </svg>
            保存图片
          </button>
          
          <!-- 清除画布 -->
          <button @click="handleClearCanvas" class="action-button">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
            清除画布
          </button>
        </div>
      </div>
    </header>
    
    <!-- 主要内容区域 -->
    <main class="app-main">
      <!-- 工具栏 -->
      <aside class="tool-panel">
        <ToolBar 
          :current-tool="currentTool"
          @tool-selected="handleToolChange"
        />
      </aside>
      
      <!-- 画布区域 -->
      <section class="canvas-container">
        <Canvas 
          ref="canvasRef"
          :current-tool="currentTool"
        />
      </section>
      
      <!-- 属性面板 -->
      <aside class="property-panel-container">
        <PropertyPanel 
          :current-tool="currentTool"
        v-if="currentTool !== null" />
        <div class="no-property-panel" v-else>
          <p>请选择一个工具以查看属性</p>
        </div>
      </aside>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useUndoRedoStore } from './store/undoRedoStore';
import { usePropertyStore } from './store/propertyStore';
import { toolManager } from './module/tools';
import ToolBar from './components/ToolBar.vue';
import Canvas from './components/Canvas.vue';
import PropertyPanel from './components/PropertyPanel.vue';
import type { ToolType } from './types/toolType';
import { DrawingToolType } from './types/toolType';
import { AdjustmentToolType, EditToolType, OneClickActionToolType } from './types/toolType';

// 响应式引用
const currentTool = ref<ToolType>(DrawingToolType.BRUSH);
const fileInput = ref<HTMLInputElement>();
const canvasRef = ref<InstanceType<typeof Canvas>>();

// 状态管理
const propertyStore = usePropertyStore();

// 状态管理
const undoRedoStore = useUndoRedoStore();

/**
 * 是否可以撤销
 */
const canUndo = computed(() => undoRedoStore.canUndo);

/**
 * 是否可以重做
 */
const canRedo = computed(() => undoRedoStore.canRedo);

/**
 * 处理工具切换
 * @param tool 选中的工具
 */
function handleToolChange(tool: ToolType) {
  currentTool.value = tool;
  // 更新工具管理器中的当前工具
  toolManager.setTool(tool);
  // 更新属性商店中的选中工具
  switch (tool) {
    case DrawingToolType.BRUSH:
    case DrawingToolType.ERASER:
      if (propertyStore.updateTool) {
        propertyStore.updateTool(tool as any);
      }
      break;
    case AdjustmentToolType.HSL:
    case AdjustmentToolType.BRIGHTNESS:
    case AdjustmentToolType.CONTRAST:
    case AdjustmentToolType.SATURATION:
    case AdjustmentToolType.CURVE:
    case AdjustmentToolType.TONE_MAPPING:
      if (propertyStore.applyAdjustment) {
        propertyStore.applyAdjustment(tool as AdjustmentToolType);
      }
      break;
    case EditToolType.CROP:
    case EditToolType.WATERMARK:
      if (propertyStore.applyEditTool) {
        propertyStore.applyEditTool(tool as EditToolType);
      }
      break;
    case OneClickActionToolType.BEAUTIFY:
      if (propertyStore.applyEffect) {
        propertyStore.applyEffect(tool as OneClickActionToolType);
      }
      break;
    // 灰度、反相、旋转和翻转工具现在通过PropertyPanel中的UI来触发，不再在这里直接调用
    case OneClickActionToolType.GRAYSCALE:
    case OneClickActionToolType.INVERT:
    case OneClickActionToolType.ROTATE_LEFT:
    case OneClickActionToolType.ROTATE_RIGHT:
    case OneClickActionToolType.FLIP_HORIZONTAL:
    case OneClickActionToolType.FLIP_VERTICAL:
      // 只设置状态，不直接调用方法，让PropertyPanel中的UI来处理
      break;
    default:
      if (propertyStore.updateTool) {
        propertyStore.updateTool(tool as any);
      }
      break;
  }
  console.log(`工具已选择: ${tool}`);
}

/**
 * 处理文件上传
 * @param event 文件选择事件
 */
async function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (!file) {
    console.warn('没有选择文件');
    return;
  }
  
  console.log('选择的文件:', file.name, '大小:', file.size, '类型:', file.type);
  
  // 验证文件类型
  if (!file.type.match('image.*')) {
    console.error('不支持的文件类型:', file.type);
    alert('请选择有效的图片文件');
    if (target) target.value = '';
    return;
  }
  
  try {
    console.log('开始加载图片...');
    // 调用工具管理器加载图片
    await toolManager.loadImageFromFile(file);
    console.log('图片加载成功');
  } catch (error) {
    console.error('加载图片失败:', error);
    // 提供更具体的错误信息
    const errorMessage = error instanceof Error ? error.message : String(error);
    alert(`加载图片失败: ${errorMessage}\n请重试`);
  } finally {
    // 重置文件输入，允许重复选择相同文件
    if (target) target.value = '';
  }
}

/**
 * 保存图片
 */
function handleSaveAs() {
  try {
    // 调用保存功能，将以.img扩展名保存图片
    toolManager.saveImage('edited-image');
  } catch (error) {
    console.error('保存图片失败:', error);
    alert('保存图片失败，请重试');
  }
}

/**
   * 处理撤销操作
   */
  function handleUndo() {
    console.log('撤销按钮被点击');
    console.log(`撤销前状态: canUndo=${undoRedoStore.canUndo}, currentIndex=${undoRedoStore.currentIndex}, history.length=${undoRedoStore.history.length}`);
    if (undoRedoStore.canUndo) {
      const result = toolManager.undo();
      console.log(`撤销操作结果: ${result}`);
      console.log(`撤销后状态: canUndo=${undoRedoStore.canUndo}, canRedo=${undoRedoStore.canRedo}`);
    } else {
      console.log('撤销操作被阻止: 没有可撤销的操作');
    }
  }

  /**
   * 处理重做操作
   */
  function handleRedo() {
    console.log('重做按钮被点击');
    console.log(`重做前状态: canRedo=${undoRedoStore.canRedo}, currentIndex=${undoRedoStore.currentIndex}, history.length=${undoRedoStore.history.length}`);
    if (undoRedoStore.canRedo) {
      const result = toolManager.redo();
      console.log(`重做操作结果: ${result}`);
      console.log(`重做后状态: canUndo=${undoRedoStore.canUndo}, canRedo=${undoRedoStore.canRedo}`);
    } else {
      console.log('重做操作被阻止: 没有可重做的操作');
    }
  }

/**
 * 清除画布
 */
function handleClearCanvas() {
  if (confirm('确定要清除画布吗？此操作不可撤销。')) {
    toolManager.clearCanvas();
  }
}

/**
 * 初始化应用
 */
onMounted(() => {
  // 设置默认工具
  toolManager.setTool(currentTool.value);
  if (propertyStore.updateTool) {
    propertyStore.updateTool(currentTool.value as any);
  }
  
  // 监听键盘快捷键
  document.addEventListener('keydown', (e) => {
    // Ctrl+Z 撤销
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      handleUndo();
    }
    // Ctrl+Y 重做
    if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
      e.preventDefault();
      handleRedo();
    }
  });
});
</script>

<style>
/* 全局样式重置 */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  background-color: #f0f0f0;
}

#app {
  height: 100%;
}

/* 应用容器 */
.app-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

/* 顶部导航栏 */
.app-header {
  background-color: #2c3e50;
  color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
}

.app-title {
  font-size: 24px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

.logo {
  display: inline-block;
  background-color: #e74c3c;
  color: white;
  width: 30px;
  height: 30px;
  line-height: 30px;
  text-align: center;
  border-radius: 4px;
  margin-right: 8px;
  font-weight: bold;
}

.subtitle {
  font-size: 16px;
  color: #bdc3c7;
  margin-left: 5px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background-color: #34495e;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s, transform 0.1s;
}

.action-button:hover:not(:disabled) {
  background-color: #4a5f7a;
}

.action-button:active:not(:disabled) {
  transform: translateY(1px);
}

.action-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.file-input-label {
  cursor: pointer;
}

.separator {
  width: 1px;
  height: 24px;
  background-color: #4a5f7a;
  margin: 0 4px;
}

/* 主要内容区域 */
.app-main {
  display: flex;
  flex: 1;
  overflow: hidden;
  position: relative;
}

/* 工具栏容器 */
.tool-panel {
  width: 180px;
  background-color: #34495e;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.15);
  overflow-y: auto;
  flex-shrink: 0;
}

/* 画布容器 */
.canvas-container {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background-color: #f0f0f0;
  overflow: auto;
  min-width: 0; /* 防止内容溢出 */
  margin: 0 10px;
  border-radius: 8px;
}

/* 属性面板容器 */
.property-panel-container {
  width: 280px;
  background-color: #f8f9fa;
  box-shadow: -2px 0 4px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}

/* 无属性面板显示 */
.no-property-panel {
  width: 100%;
  height: 100%;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .property-panel-container {
    width: 250px;
  }
}

@media (max-width: 768px) {
  .app-main {
    flex-direction: column;
  }
  
  .tool-panel {
    width: 100%;
    height: 60px;
    overflow-x: auto;
    overflow-y: hidden;
    display: flex;
  }
  
  .property-panel-container {
    width: 100%;
    height: 200px;
  }
  
  .header-actions {
    gap: 4px;
  }
  
  .action-button {
    padding: 6px 8px;
    font-size: 12px;
  }
  
  .action-button svg {
    width: 14px;
    height: 14px;
  }
}
</style>
