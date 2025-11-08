# Photoshop Vue3 Enhanced API文档

本文档记录了Photoshop Vue3 Enhanced项目的主要API接口和功能。

## 1. 工具管理器 (ToolManager)

### 1.1 初始化和配置

```typescript
// 导入工具管理器
import { toolManager } from './module/tools';

// 初始化工具管理器
toolManager.init(canvasContext);

// 设置当前工具
toolManager.setTool(DrawingToolType.BRUSH);

/**
 * 设置当前使用的工具
 * @param tool 工具类型枚举值
 * 
 * 功能说明：
 * 1. 自动重置：切换工具时会自动停止当前绘图操作并重置绘图状态
 * 2. 上下文状态维护：确保画布上下文状态正确，避免工具间状态混淆
 * 3. 支持的工具类型：包括绘图工具(BRUSH, ERASER)、编辑工具(CROP等)和调整工具
 */
```

### 1.2 绘图工具API

#### 开始绘图
```typescript
toolManager.startDrawing(x, y, color, lineWidth);
```
- **参数**:
  - `x`: 横坐标
  - `y`: 纵坐标
  - `color`: 颜色值
  - `lineWidth`: 线宽
- **功能说明**:
  1. 动态颜色支持：从propertyStore获取最新的颜色设置
  2. 工具类型区分：根据当前工具类型设置不同的绘图模式
  3. 透明度支持：支持从propertyStore获取透明度设置

#### 绘制中
```typescript
toolManager.draw(x, y);
```
- **参数**:
  - `x`: 横坐标
  - `y`: 纵坐标

#### 停止绘图
```typescript
toolManager.stopDrawing();
```

### 1.3 图像编辑API

#### 裁剪图像
```typescript
toolManager.cropImage(cropArea);
```
- **参数**:  
  - `cropArea`: 裁剪区域对象，包含 `x`, `y`, `width`, `height` 属性
- **返回值**: boolean 表示裁剪是否成功
- **说明**: 裁剪图像到指定区域，并保存状态到历史记录
- **注意**: 
  - 已修复 - 修复了状态保存时的参数传递问题，现在正确传递canvas和ctx对象
  - 增强了错误处理和日志记录能力，添加了多层验证确保操作安全性
  - 调用流程: 验证canvasContext -> 检查有效性 -> 获取canvas对象 -> 验证裁剪区域 -> 调用crop.ts中的cropImage -> 保存状态 -> 记录操作结果
- **验证说明**:
  1. 高DPI坐标转换：确保传入的坐标已根据设备像素比(DPR)转换为实际像素坐标
  2. 区域有效性验证：裁剪区域会被验证并调整为有效范围（确保在画布边界内）
  3. 撤销/重做支持：裁剪操作会自动保存到历史记录中，支持撤销操作
  4. 完整错误处理：包含全面的参数验证和异常捕获机制

### 重置裁剪选择

**方法名**：resetCropSelection

**功能描述**：重置当前的裁剪选择区域，清除用户已创建的裁剪框。

**参数**：无

**返回值**：无

**调用示例**：
```typescript
// 重置裁剪选择区域
resetCropSelection();
```

**注意事项**：
- 已修复方法调用错误，使用正确的updateCropArea方法更新裁剪区域状态。
- 已优化裁剪框交互逻辑，支持长按鼠标自由调整裁剪框大小。
- 初始裁剪框大小已从1x1优化为更合理的100x100，居中显示在点击位置。

### 画布自适应调整

**功能描述**：根据图片尺寸自动调整画布显示方式。

**特性**：
- 所有尺寸的图片自动撑满画布显示，使用Math.max计算缩放比例确保完全填充
- 保持图片原始宽高比，避免变形
- 支持窗口大小变化时动态调整画布大小
- 移除了水平和垂直滚动条，确保内容完全可见

## 裁剪功能优化

在裁剪工具选择后，优化了裁剪区域的计算逻辑和显示效果，确保在不同画布缩放级别下裁剪功能的准确性和响应性。

### 功能描述
修复了裁剪功能在画布缩放后的计算问题，并增强了裁剪框的显示效果，使其更加明显和易于使用。

### 优化内容
- 更新裁剪区域坐标计算逻辑，考虑画布缩放比例
- 优化初始裁剪框设置，从点击位置居中开始创建裁剪区域，初始大小为20×20像素
- 改进updateCropSelection函数，确保最小裁剪尺寸至少为5像素，提高可见性
- 使用computedStyle获取更准确的画布显示尺寸
- 增加防除零保护，提高代码健壮性
- 添加调试日志，便于问题排查

### 裁剪框显示增强
- 修改显示条件，从依赖工具类型改为直接使用cropSelection.show变量控制
- 添加红色虚线边框和半透明白色背景，提高裁剪框的可见性
- 增强拖拽手柄的样式，使用10×10像素的圆形白色手柄，带有红色边框
- 为不同位置的手柄设置合适的鼠标指针样式，提升用户体验
- 优化裁剪操作流程，应用裁剪后无论成功与否都隐藏裁剪框并自动切换回选择工具
- 新增统一的状态重置函数，确保裁剪状态完全清理，包括裁剪选择状态、裁剪框显示状态、工具状态和属性面板裁剪信息的同步重置

#### 更新裁剪区域
```typescript
propertyStore.updateCropArea(cropArea);
```
- **参数**:  
  - `cropArea`: 裁剪区域对象，包含 `x`, `y`, `width`, `height` 属性
- **返回值**: 无
- **说明**: 更新propertyStore中的裁剪区域信息，确保UI和状态同步
- **注意**: 在Canvas组件的裁剪操作中，会自动处理DPI缩放并同步更新该状态

#### 执行图像裁剪操作
```typescript
await cropImage(canvasContext, cropArea);
```
- **参数**: 
  - `canvasContext`: 画布上下文对象
  - `cropArea`: 裁剪区域对象，包含 `x`, `y`, `width`, `height` 属性
- **返回值**: `Promise<boolean>` - 裁剪是否成功
- **说明**: 根据指定的裁剪区域对画布图像进行裁剪，裁剪成功后会自动更新画布尺寸并保存历史状态用于撤销功能
- **注意**: 裁剪操作会考虑DPI缩放，确保在不同设备上的一致性

#### 添加水印
```typescript
toolManager.addWatermark(options);
```
- **参数**:  
  - `options`: 水印选项对象，包含 `text`, `fontSize`, `color`, `opacity`, `position` 属性
- **注意**: 
  - **已修复**: 修复了命名冲突问题，通过重命名导入的addWatermark函数为applyWatermark避免递归调用
  - 增强了错误处理和日志记录能力，添加了详细的参数验证和状态保存结果检查
  - 调用流程: 验证canvasContext -> 检查有效性 -> 验证水印参数 -> 调用watermark.ts中的addWatermark -> 保存状态 -> 记录操作结果

### 1.4 图像调整API

#### 调整亮度
```typescript
toolManager.adjustBrightness(brightness);
```
- **参数**:
  - `brightness`: 亮度值 (30 到 70，默认50为原始亮度，调整范围更温和)
- **优化说明**: 调整了亮度算法，使用更温和的调整因子（-40%到40%范围），避免效果过强

#### 调整对比度
```typescript
toolManager.adjustContrast(contrast);
```
- **参数**:
  - `contrast`: 对比度值 (-100 到 100)

#### 调整饱和度
```typescript
toolManager.adjustSaturation(saturation);
```
- **参数**:
  - `saturation`: 饱和度值 (-50 到 50，默认0为原始饱和度，调整范围更温和)
- **优化说明**: 调整了饱和度算法，使用更温和的调整因子（-50%到50%范围），避免效果过强

#### 调整HSL
```typescript
toolManager.adjustHSL(hsl);
```
- **参数**:
  - `hsl`: HSL对象，包含 `hue` (0-360), `saturation` (-100-100), `lightness` (-100-100) 属性
- **功能说明**: 调整图像的色相、饱和度和亮度，提供更精确的颜色控制

#### 调整曲线
```typescript
toolManager.adjustCurve(params);
```
- **参数**:
  - `params`: 曲线参数对象，包含 `channel` ('RGB', 'R', 'G', 'B'), `input` (0-255), `output` (0-255) 属性
- **功能说明**: 通过曲线调整图像的色调和对比度，支持多通道精细调整

#### 旋转图像
```typescript
toolManager.rotateImage(angle);
```
- **参数**:
  - `angle`: 旋转角度，支持 90（顺时针）、-90（逆时针）和 180
- **说明**: 旋转图像并保存状态到历史记录，支持撤销操作
- **新功能说明**: 已优化旋转工具交互，添加了UI确认按钮，支持左旋90°和右旋90°快捷操作

#### 灰度处理
```typescript
toolManager.applyGrayscale();
```
- **说明**: 将图像转换为灰度效果并保存状态到历史记录，支持撤销操作

#### 图像反相
```typescript
toolManager.applyInvert();
```
- **说明**: 对图像进行反相处理，将每个像素的RGB值转换为其补色值，并保存状态到历史记录，支持撤销操作

#### 水平翻转图像
```typescript
toolManager.flipImageHorizontal();
```
- **说明**: 水平翻转图像并保存状态到历史记录，支持撤销操作
- **功能说明**:
  1. 通过Canvas API实现图像水平翻转
  2. 自动保存操作状态到历史记录
  3. 支持撤销/重做操作
  4. 包含完整的错误处理和日志记录

#### 垂直翻转图像
```typescript
toolManager.flipImageVertical();
```
- **说明**: 垂直翻转图像并保存状态到历史记录，支持撤销操作
- **功能说明**:
  1. 通过Canvas API实现图像垂直翻转
  2. 自动保存操作状态到历史记录
  3. 支持撤销/重做操作
  4. 包含完整的错误处理和日志记录

### 1.5 历史记录操作

#### 撤销操作
```typescript
toolManager.undo();
```
- **返回值**: 布尔值，表示操作是否成功
- **功能说明**:
  1. 边界检查：确保在有效范围内执行撤销操作
  2. 数据验证：执行前验证状态数据和画布上下文的有效性
  3. 历史记录管理：自动维护历史记录索引

#### 重做操作
```typescript
toolManager.redo();
```
- **返回值**: 布尔值，表示操作是否成功
- **功能说明**:
  1. 边界检查：确保在有效范围内执行重做操作
  2. 数据验证：执行前验证状态数据和画布上下文的有效性
  3. 历史记录管理：自动维护历史记录索引

## 2. 核心功能模块

### 2.1 绘图模块 (drawing.ts)

#### 开始绘图
```typescript
startDrawing(e, canvasContext, tool, color, size, opacity);
```
- **修复说明**: 已修复坐标计算问题，移除了重复的坐标转换逻辑

### 2.2 裁剪模块 (crop.ts)

#### 裁剪图像
```typescript
cropImage(canvasContext, cropArea);
```
- **修复说明**: 
  - 移除了crop.ts中重复的状态保存调用，状态保存由tools.ts中的cropImage方法统一处理
  - 增强了tools.ts中cropImage方法的错误处理和日志记录，添加了canvasContext有效性检查和canvas对象获取的安全措施
  - 修复了validateCropArea函数，现在返回有效的裁剪区域对象而不是布尔值，并确保使用正确的裁剪参数进行操作
  - 优化了裁剪操作的坐标处理，对裁剪区域坐标进行了向下取整处理，避免潜在的绘图错误

### 2.3 水印模块 (watermark.ts)

#### 添加水印
```typescript
addWatermark(canvasContext, options);
```
- **修复说明**: 已修复CanvasContext接口使用方式，确保正确调用getCanvas()和getContext()方法
- **修复说明**: 
  - 已修复状态保存问题，正确传递canvas和ctx对象到undoRedoStore.saveCanvasState方法
  - 增强了tools.ts中addWatermark方法的错误处理和日志记录，添加了canvasContext有效性检查和参数验证的详细日志
  - **已修复**: 修复了tools.ts中的命名冲突问题，通过导入重命名避免递归调用

## 3. 组件接口

### 3.1 Canvas组件

```vue
<Canvas 
  ref="canvasRef"
  :current-tool="currentTool"
  :width="width"
  :height="height"
/>
```
- **属性**:
  - `current-tool`: 当前选中的工具
  - `width`: 画布宽度（可选）
  - `height`: 画布高度（可选）
- **暴露方法**:
  - `getCanvasContext()`: 获取画布上下文对象
  - `redraw()`: 重绘画布

### 3.2 PropertyPanel组件（已修复）

```vue
<PropertyPanel 
  :current-tool="currentTool"
  v-if="currentTool !== null"
/>
```
- **属性**:
  - `current-tool`: 当前选中的工具
- **功能说明**:
  - 动态显示所选工具的属性参数
  - 支持所有工具类型的参数调整，包括绘图工具、编辑工具和调整工具
  - **已修复**: 添加了HSL调整UI组件，现在可以通过滑块调整色相、饱和度和亮度
  - **已修复**: 增强了工具参数面板的显示逻辑，确保工具选择后正确显示参数
  - **已添加**: 添加了曲线工具UI组件，支持通道选择和数值栏交互

### 3.2 ToolBar组件

```vue
<ToolBar 
  :current-tool="currentTool"
  @tool-selected="handleToolChange"
/>
```
- **属性**:
  - `current-tool`: 当前选中的工具
- **事件**:
  - `tool-selected`: 工具选择事件



## 4. 状态管理

### 4.1 属性存储 (propertyStore)

```typescript
import { usePropertyStore } from './store/propertyStore';

const propertyStore = usePropertyStore();
// 访问和修改工具属性
```

### 4.2 撤销重做存储 (undoRedoStore)

```typescript
import { useUndoRedoStore } from './store/undoRedoStore';

const undoRedoStore = useUndoRedoStore();
// 访问和操作历史记录
```

### 4.3 工具选择和属性更新机制（已优化）

```typescript
// 在App.vue中的工具选择处理逻辑
const onToolSelected = (tool: ToolType) => {
  currentTool.value = tool;
  toolManager.setTool(tool);
  
  // 根据工具类型调用对应的store方法
  switch (tool) {
    case DrawingToolType.BRUSH:
    case DrawingToolType.ERASER:
      propertyStore.updateTool(tool as DrawingToolType);
      break;
    case AdjustmentToolType.HSL:
    case AdjustmentToolType.BRIGHTNESS:
    case AdjustmentToolType.CONTRAST:
    case AdjustmentToolType.SATURATION:
    case AdjustmentToolType.CURVE:
    case AdjustmentToolType.TONE_MAPPING:
      propertyStore.applyAdjustment(tool as AdjustmentToolType);
      break;
    case EditToolType.CROP:
    case EditToolType.WATERMARK:
      propertyStore.applyEditTool(tool as EditToolType);
      break;
    case OneClickActionToolType.BEAUTIFY:
    case OneClickActionToolType.GRAYSCALE:
    case OneClickActionToolType.INVERT:
    case OneClickActionToolType.FLIP_HORIZONTAL:
    case OneClickActionToolType.FLIP_VERTICAL:
    case OneClickActionToolType.ROTATE_LEFT:
    case OneClickActionToolType.ROTATE_RIGHT:
      propertyStore.applyEffect(tool as OneClickActionToolType);
      break;
  }
};
```

## 5. 错误处理

- 所有API方法都包含基本的参数验证和错误处理
- 重要操作会记录日志信息
- 关键功能已修复以确保正常工作

## 6. 版本历史

### 最近更新
- 修复了绘图工具（画笔/橡皮擦）的坐标计算问题
- 修复了裁剪功能的状态保存问题
- **修复了水印功能无法使用的问题**：解决了tools.ts中的命名冲突问题，通过导入重命名避免递归调用
- **优化了亮度和饱和度调整**：减小了调整范围和效果强度，使调整结果更加自然
  - 亮度范围从-100-100调整为30-70，算法因子调整为更温和的值
  - 饱和度范围从-100-100调整为-50-50，算法因子调整为更温和的值
- **修复了HSL功能问题**：添加了HSL调整UI组件，现在可以通过滑块调整色相、饱和度和亮度
- **修复了点击菜单右侧不显示参数的问题**：
  - 增强了PropertyPanel组件，添加了对所有工具类型的参数支持
  - 优化了App.vue中的工具选择和属性更新逻辑
  - 添加了工具参数面板的条件显示，确保参数正确渲染
  - 增加了日志记录，方便调试工具选择过程

### 版本详情
- **v0.1.4**
  - 实现了反相工具UI显示和交互功能
  - 修复了反相工具点击后参数不显示的问题
  - 更新了工具调用逻辑，将反相工具通过属性面板UI触发
- **v0.1.3**
  - 添加水平和垂直翻转功能，实现了flipImageHorizontal和flipImageVertical方法
  - 为旋转和翻转工具添加了UI确认按钮，优化了用户交互
  - 调整了旋转工具的处理逻辑，直接调用rotateImage方法
  - 优化了PropertyPanel组件中旋转和翻转工具的UI显示，按钮居中且避免重复文本
- **v0.1.2**
  - 调整HSL参数阈值范围（色相0-180，饱和度-50-50，亮度-50-50）
  - 修复曲线工具点击右侧数值栏无反应的问题
  - 添加曲线工具UI组件，支持通道选择和数值输入
- **v0.1.1**
  - 修复工具选择后属性面板不显示参数的问题
  - 增加HSL调整功能
  - 扩展PropertyPanel组件支持更多工具类型
- **v0.1.0**
  - 初始版本，实现基础功能