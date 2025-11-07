import { CanvasContext } from '../types/contextType';
import { CurveAdjustmentState, CurvePoint } from '../types/curveType';
import { useUndoRedoStore } from '../store/undoRedoStore';

/**
 * 应用曲线调整到图像
 * @param canvasContext Canvas上下文
 * @param curveState 曲线调整状态
 */
export function applyCurveAdjustment(canvasContext: CanvasContext, curveState: CurveAdjustmentState): void {
  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return;
  }

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  const undoRedoStore = useUndoRedoStore();
  
  try {
    // 获取图像数据
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // 创建查找表，用于快速查询曲线值
    const redLookupTable = createLookupTable(curveState.redCurve);
    const greenLookupTable = createLookupTable(curveState.greenCurve);
    const blueLookupTable = createLookupTable(curveState.blueCurve);
    
    // 应用曲线调整到每个像素
    for (let i = 0; i < data.length; i += 4) {
      // 应用曲线调整到RGB通道
      data[i] = redLookupTable[data[i]];
      data[i + 1] = greenLookupTable[data[i + 1]];
      data[i + 2] = blueLookupTable[data[i + 2]];
    }
    
    // 将调整后的数据放回画布
    ctx.putImageData(imageData, 0, 0);
    
    // 保存当前状态到历史记录
    const updatedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoRedoStore.saveCanvasState(updatedImageData);
    
    console.log('Curve adjustment applied successfully');
  } catch (error) {
    console.error('Failed to apply curve adjustment:', error);
  }
}

/**
 * 创建曲线查找表
 */
function createLookupTable(points: CurvePoint[]): number[] {
  // 确保点集已排序
  const sortedPoints = [...points].sort((a, b) => a.input - b.input);
  
  // 创建256个值的查找表
  const lookupTable = new Array(256);
  
  // 线性插值计算每个输入值对应的输出值
  for (let input = 0; input < 256; input++) {
    lookupTable[input] = interpolateCurvePoint(sortedPoints, input);
  }
  
  return lookupTable;
}

/**
 * 对曲线点进行线性插值
 */
function interpolateCurvePoint(points: CurvePoint[], input: number): number {
  // 查找输入值对应的曲线区间
  let leftIndex = 0;
  let rightIndex = points.length - 1;
  
  // 如果输入值小于第一个点或大于最后一个点，使用边界点
  if (input <= points[0].input) {
    return points[0].output;
  }
  if (input >= points[rightIndex].input) {
    return points[rightIndex].output;
  }
  
  // 二分查找找到输入值所在的区间
  while (rightIndex - leftIndex > 1) {
    const midIndex = Math.floor((leftIndex + rightIndex) / 2);
    if (input <= points[midIndex].input) {
      rightIndex = midIndex;
    } else {
      leftIndex = midIndex;
    }
  }
  
  // 获取区间的两个端点
  const leftPoint = points[leftIndex];
  const rightPoint = points[rightIndex];
  
  // 如果两点重合，直接返回输出值
  if (rightPoint.input === leftPoint.input) {
    return leftPoint.output;
  }
  
  // 线性插值计算输出值
  const ratio = (input - leftPoint.input) / (rightPoint.input - leftPoint.input);
  const output = leftPoint.output + ratio * (rightPoint.output - leftPoint.output);
  
  // 确保输出值在0-255范围内
  return Math.min(255, Math.max(0, Math.round(output)));
}

/**
 * 获取默认曲线状态（线性）
 */
export function getDefaultCurveState(): CurveAdjustmentState {
  return {
    redCurve: [
      { input: 0, output: 0 },
      { input: 128, output: 128 },
      { input: 255, output: 255 }
    ],
    greenCurve: [
      { input: 0, output: 0 },
      { input: 128, output: 128 },
      { input: 255, output: 255 }
    ],
    blueCurve: [
      { input: 0, output: 0 },
      { input: 128, output: 128 },
      { input: 255, output: 255 }
    ]
  };
}

/**
 * 创建预设曲线形状
 */
export function createPresetCurve(type: string): CurvePoint[] {
  switch (type) {
    case 's-curve':
      // 增加对比度的S型曲线
      return [
        { input: 0, output: 30 },
        { input: 96, output: 96 },
        { input: 160, output: 160 },
        { input: 255, output: 225 }
      ];
    case 'high-contrast':
      // 高对比度曲线
      return [
        { input: 0, output: 0 },
        { input: 64, output: 32 },
        { input: 128, output: 128 },
        { input: 192, output: 224 },
        { input: 255, output: 255 }
      ];
    case 'soften':
      // 柔化曲线
      return [
        { input: 0, output: 20 },
        { input: 64, output: 80 },
        { input: 128, output: 128 },
        { input: 192, output: 176 },
        { input: 255, output: 235 }
      ];
    case 'invert':
      // 反相曲线
      return [
        { input: 0, output: 255 },
        { input: 255, output: 0 }
      ];
    case 'linear':
    default:
      return [
        { input: 0, output: 0 },
        { input: 128, output: 128 },
        { input: 255, output: 255 }
      ];
  }
}