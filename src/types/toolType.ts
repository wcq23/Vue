/**
 * 绘图工具类型
 */
export enum DrawingToolType {
  BRUSH = 'BRUSH',     // 画笔
  ERASER = 'ERASER'    // 橡皮擦
}

/**
 * 编辑工具类型
 */
export enum EditToolType {
  CROP = 'CROP',       // 裁剪
  WATERMARK = 'WATERMARK', // 水印
}

/**
 * 调整工具类型
 */
export enum AdjustmentToolType {
  BRIGHTNESS = 'BRIGHTNESS',   // 亮度
  CONTRAST = 'CONTRAST',       // 对比度
  SATURATION = 'SATURATION',   // 饱和度
  HSL = 'HSL',                 // 色相、饱和度、亮度
  CURVE = 'CURVE',             // 曲线
  TONE_MAPPING = 'TONE_MAPPING', // 色调映射
}

/**
 * 一键操作工具类型
 */
export enum OneClickActionToolType {
  BEAUTIFY = 'BEAUTIFY',       // 美颜
  GRAYSCALE = 'GRAYSCALE',     // 灰度
  INVERT = 'INVERT',           // 反相
  FLIP_HORIZONTAL = 'FLIP_HORIZONTAL', // 水平翻转
  FLIP_VERTICAL = 'FLIP_VERTICAL',   // 垂直翻转
  ROTATE_LEFT = 'ROTATE_LEFT',       // 向左旋转
  ROTATE_RIGHT = 'ROTATE_RIGHT',     // 向右旋转
}

/**
 * 所有工具类型的联合类型
 */
export type ToolType = 
  | DrawingToolType 
  | EditToolType 
  | AdjustmentToolType 
  | OneClickActionToolType;

// 枚举类型已在定义时导出，无需重复导出

/**
 * 获取工具类型的分类
 */
export function getToolCategory(tool: ToolType): string {
  if (Object.values(DrawingToolType).includes(tool as DrawingToolType)) {
    return 'drawing';
  } else if (Object.values(EditToolType).includes(tool as EditToolType)) {
    return 'edit';
  } else if (Object.values(AdjustmentToolType).includes(tool as AdjustmentToolType)) {
    return 'adjustment';
  } else if (Object.values(OneClickActionToolType).includes(tool as OneClickActionToolType)) {
    return 'oneClick';
  }
  return 'unknown';
}

/**
 * 获取工具的显示名称
 */
export function getToolDisplayName(tool: ToolType): string {
  const toolNames: Record<ToolType, string> = {
    [DrawingToolType.BRUSH]: '画笔',
    [DrawingToolType.ERASER]: '橡皮擦',
    [EditToolType.CROP]: '裁剪',
    [EditToolType.WATERMARK]: '水印',
    [AdjustmentToolType.BRIGHTNESS]: '亮度',
    [AdjustmentToolType.CONTRAST]: '对比度',
    [AdjustmentToolType.SATURATION]: '饱和度',
    [AdjustmentToolType.HSL]: 'HSL',
    [AdjustmentToolType.CURVE]: '曲线',
    [AdjustmentToolType.TONE_MAPPING]: '色调映射',
    [OneClickActionToolType.BEAUTIFY]: '美颜',
    [OneClickActionToolType.GRAYSCALE]: '灰度',
    [OneClickActionToolType.INVERT]: '反相',
    [OneClickActionToolType.FLIP_HORIZONTAL]: '水平翻转',
    [OneClickActionToolType.FLIP_VERTICAL]: '垂直翻转',
    [OneClickActionToolType.ROTATE_LEFT]: '向左旋转',
    [OneClickActionToolType.ROTATE_RIGHT]: '向右旋转',
  };
  return toolNames[tool] || tool.toString();
}