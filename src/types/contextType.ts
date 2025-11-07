import { Ref } from 'vue';

// Canvas上下文类型定义
export interface CanvasContext {
  canvas: Ref<HTMLCanvasElement | null>;
  ctx: Ref<CanvasRenderingContext2D | null>;
  getContext(): Ref<CanvasRenderingContext2D | null>;
  getCanvas(): Ref<HTMLCanvasElement | null>;
  isValid(): boolean;
  isCanvasValid(): boolean;
  isContextValid(): boolean;
}