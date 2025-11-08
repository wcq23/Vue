// 曲线调整类型定义
export interface CurvePoint {
  input: number;  // 输入值 (0-255)
  output: number; // 输出值 (0-255)
}

export type CurveChannel = 'RGB' | 'R' | 'G' | 'B';

export interface CurveAdjustmentState {
  redCurve: CurvePoint[];
  greenCurve: CurvePoint[];
  blueCurve: CurvePoint[];
}