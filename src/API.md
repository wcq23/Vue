# Photoshop Vue3 增强版 - API 文档

## 版本历史

### v0.1.5 版本
- 简化裁剪功能实现
- 优化裁剪工具交互，仅保留左键长按拉取裁剪框功能
- 修复裁剪框创建和拖动逻辑

### v0.1.4 版本
- 实现反相工具相关功能
- 修复反相工具点击后参数不显示的问题
- 实现ToolManager.applyInvert方法，支持图像反相处理

### v0.1.3 版本
- 修复反相工具不生效的问题
- 更新相关API文档

### v0.1.2 版本
- 添加反相工具UI组件
- 修复工具选择逻辑

### v0.1.1 版本
- 优化图像处理性能
- 修复部分工具状态管理问题

### v0.1.0 版本
- 初始版本发布
- 实现基本的图像处理功能

## 核心API方法

### 1. 裁剪图像
```typescript
/**
 * 裁剪图像到指定区域
 */
cropImage(cropArea: { x: number, y: number, width: number, height: number }): boolean;
```
**功能说明**：裁剪图像到指定区域。简化后的裁剪功能仅支持左键长按拉取裁剪框的交互方式。

**参数**：
- `cropArea`：裁剪区域对象，包含x、y、width、height属性（实际像素坐标）

**返回值**：boolean - 裁剪操作是否成功

**交互说明**：
1. 选择裁剪工具后，画布会显示默认裁剪框（整个画布）
2. 在画布上左键长按并拖动，可以创建新的裁剪框
3. 拖动过程中实时显示裁剪框大小和位置
4. 松开鼠标完成裁剪框创建
5. 点击「确认」按钮执行裁剪，点击「取消」按钮放弃裁剪

**使用示例**：
```typescript
// 获取裁剪区域（CSS坐标系统）
const cropArea = { x: 100, y: 50, width: 300, height: 200 };

// 获取设备像素比
const dpr = window.devicePixelRatio || 1;

// 转换为实际像素坐标
const pixelCropArea = {
  x: Math.floor(cropArea.x * dpr),
  y: Math.floor(cropArea.y * dpr),
  width: Math.floor(cropArea.width * dpr),
  height: Math.floor(cropArea.height * dpr)
};

// 执行裁剪
const success = toolManager.cropImage(pixelCropArea);
if (success) {
  console.log('裁剪成功');
} else {
  console.log('裁剪失败');
}
```

### 2. 调整亮度
```typescript
/**
 * 调整图像亮度
 */
adjustBrightness(value: number): void;
```
**功能说明**：调整图像的亮度值。

**参数**：
- `value`：亮度调整值，范围通常为-100到100

**返回值**：无

**使用场景**：需要调亮或调暗图像时使用。

### 3. 调整对比度
```typescript
/**
 * 调整图像对比度
 */
adjustContrast(value: number): void;
```
**功能说明**：调整图像的对比度值。

**参数**：
- `value`：对比度调整值，范围通常为-100到100

**返回值**：无

**使用场景**：需要增强或减弱图像明暗对比时使用。

### 4. 调整饱和度
```typescript
/**
 * 调整图像饱和度
 */
adjustSaturation(value: number): void;
```
**功能说明**：调整图像的色彩饱和度。

**参数**：
- `value`：饱和度调整值，范围通常为-100到100

**返回值**：无

**使用场景**：需要增加或减少图像色彩鲜艳程度时使用。

### 5. 图像灰度处理
```typescript
/**
 * 应用灰度效果
 */
applyGrayscale(): void;
```
**功能说明**：将图像转换为灰度效果。

**参数**：无

**返回值**：无

**使用场景**：需要将彩色图像转换为黑白效果时使用。

### 6. 图像反相处理
```typescript
/**
 * 应用反相效果
 */
applyInvert(): void;
```
**功能说明**：将图像颜色进行反相处理，使图像呈现负片效果。

**参数**：无

**返回值**：无

**使用场景**：需要创建图像负片效果、强调图像细节或进行创意图像处理时使用。

### 7. 旋转图像
```typescript
/**
 * 旋转图像
 */
rotateImage(angle: number): void;
```
**功能说明**：按照指定角度旋转图像。

**参数**：
- `angle`：旋转角度（度）

**返回值**：无

**使用场景**：需要调整图像方向时使用。

### 8. 翻转图像
```typescript
/**
 * 水平翻转图像
 */
flipHorizontal(): void;

/**
 * 垂直翻转图像
 */
flipVertical(): void;
```
**功能说明**：水平或垂直翻转图像。

**参数**：无

**返回值**：无

**使用场景**：需要镜像翻转图像时使用。