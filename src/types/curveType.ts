// 曲线调整类型定义
interface CurvePoint {
  input: number;  // 输入值
  output: number; // 输出值
}

export interface CurveAdjustmentState {
  redCurve: CurvePoint[];
  greenCurve: CurvePoint[];
  blueCurve: CurvePoint[];
}