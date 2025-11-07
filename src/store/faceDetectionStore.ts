import { defineStore } from 'pinia';

interface FaceDetection {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}

export const useFaceDetectionStore = defineStore('faceDetectionStore', {
  state: () => ({
    detections: [] as FaceDetection[],
    isLoading: false,
    error: null as string | null,
    modelLoaded: false,
  }),
  
  actions: {
    // 设置人脸检测结果
    setDetections(detections: FaceDetection[]) {
      this.detections = detections;
      this.error = null;
    },
    
    // 清除检测结果
    clearDetections() {
      this.detections = [];
    },
    
    // 设置加载状态
    setLoading(loading: boolean) {
      this.isLoading = loading;
    },
    
    // 设置错误信息
    setError(error: string) {
      this.error = error;
      this.isLoading = false;
    },
    
    // 设置模型加载状态
    setModelLoaded(loaded: boolean) {
      this.modelLoaded = loaded;
    },
    
    // 获取检测到的人脸数量
    getFaceCount(): number {
      return this.detections.length;
    },
    
    // 检查是否检测到人脸
    hasFaces(): boolean {
      return this.detections.length > 0;
    },
  },
});