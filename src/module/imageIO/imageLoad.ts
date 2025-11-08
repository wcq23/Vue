import { CanvasContext } from '../../types/contextType';
import { useUndoRedoStore } from '../../store/undoRedoStore';

/**
 * 从文件事件加载图像到Canvas
 */
export function loadImage(event: Event, canvasContext: CanvasContext): void {
  // 确保事件目标是HTMLInputElement且有文件
  if (!(event.target instanceof HTMLInputElement) || !event.target.files || event.target.files.length === 0) {
    console.error('Invalid file input');
    return;
  }

  const file = event.target.files[0];
  
  // 检查文件类型
  if (!file.type.match('image.*')) {
    console.error('Only image files are supported');
    return;
  }

  if (!canvasContext.isValid()) {
    console.error('Canvas or context is invalid');
    return;
  }

  const canvas = canvasContext.getCanvas().value!;
  const ctx = canvasContext.getContext().value!;
  const undoRedoStore = useUndoRedoStore();

  const reader = new FileReader();
  
  reader.onload = (e) => {
    const img = new Image();
    
    img.onload = () => {
      // 计算适当的缩放比例，使图像适应画布但保持原始比例
      const containerWidth = canvas.clientWidth;
      const containerHeight = canvas.clientHeight;
      const imgRatio = img.width / img.height;
      const containerRatio = containerWidth / containerHeight;
      
      let drawWidth, drawHeight;
      if (imgRatio > containerRatio) {
        // 图像更宽，按宽度缩放
        drawWidth = containerWidth * 0.9; // 留出10%的边距
        drawHeight = drawWidth / imgRatio;
      } else {
        // 图像更高，按高度缩放
        drawHeight = containerHeight * 0.9; // 留出10%的边距
        drawWidth = drawHeight * imgRatio;
      }
      
      // 计算居中位置
      const x = (containerWidth - drawWidth) / 2;
      const y = (containerHeight - drawHeight) / 2;
      
      // 清除画布
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(0, 0, containerWidth, containerHeight);
      
      // 绘制图像
      ctx.drawImage(img, x, y, drawWidth, drawHeight);
      
      // 保存当前状态到历史记录
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      undoRedoStore.saveCanvasState(imageData);
      
      console.log('Image loaded successfully');
    };
    
    img.onerror = () => {
      console.error('Failed to load image');
    };
    
    // 设置图像源
    if (typeof e.target?.result === 'string') {
      img.src = e.target.result;
    }
  };
  
  reader.onerror = () => {
    console.error('Failed to read file');
  };
  
  // 读取文件
  reader.readAsDataURL(file);
}

/**
 * 从URL加载图像到Canvas
 */
/**
 * 从文件对象加载图像到Canvas
 */
export function loadImageFromFile(canvasContext: CanvasContext, file: File): Promise<void> {
  return new Promise((resolve, reject) => {
    console.log('开始从文件加载图像:', file.name);
    
    if (!canvasContext) {
      console.error('Canvas context is null');
      reject(new Error('Canvas context is not initialized'));
      return;
    }
    
    if (!canvasContext.isValid()) {
      console.error('Canvas or context is invalid');
      reject(new Error('画布或上下文无效'));
      return;
    }

    const canvas = canvasContext.getCanvas().value!;
    const ctx = canvasContext.getContext().value!;
    
    if (!canvas || !ctx) {
      console.error('Canvas or context object is null');
      reject(new Error('无法获取画布或上下文对象'));
      return;
    }
    
    const undoRedoStore = useUndoRedoStore();

    const reader = new FileReader();
    
    reader.onload = (e) => {
      console.log('文件读取完成，开始加载图像');
      
      const img = new Image();
      img.crossOrigin = 'anonymous'; // 允许跨域加载
      
      img.onload = () => {
        console.log('图像加载完成，尺寸:', img.width, 'x', img.height);
        
        try {
          // 计算适当的缩放比例
          const containerWidth = canvas.clientWidth;
          const containerHeight = canvas.clientHeight;
          const imgRatio = img.width / img.height;
          const containerRatio = containerWidth / containerHeight;
          
          let drawWidth, drawHeight;
          if (imgRatio > containerRatio) {
            drawWidth = containerWidth * 0.9;
            drawHeight = drawWidth / imgRatio;
          } else {
            drawHeight = containerHeight * 0.9;
            drawWidth = drawHeight * imgRatio;
          }
          
          console.log('计算的绘制尺寸:', drawWidth, 'x', drawHeight);
          
          // 计算居中位置
          const x = (containerWidth - drawWidth) / 2;
          const y = (containerHeight - drawHeight) / 2;
          
          // 清除画布并绘制图像
          ctx.fillStyle = '#f5f5f5';
          ctx.fillRect(0, 0, containerWidth, containerHeight);
          ctx.drawImage(img, x, y, drawWidth, drawHeight);
          
          // 保存到历史记录
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          undoRedoStore.saveCanvasState(imageData);
          
          console.log('图像绘制成功并保存到历史记录');
          resolve();
        } catch (error) {
          console.error('处理图像时出错:', error);
          reject(new Error(`处理图像时出错: ${error instanceof Error ? error.message : String(error)}`));
        }
      };
      
      img.onerror = (event) => {
        console.error('图像加载失败:', event);
        reject(new Error('无法加载图像，请检查文件格式是否正确'));
      };
      
      img.onabort = () => {
        console.error('图像加载被中止');
        reject(new Error('图像加载被中止'));
      };
      
      // 设置图像源
      if (e.target && typeof e.target.result === 'string') {
        img.src = e.target.result;
      } else {
        console.error('无效的文件内容');
        reject(new Error('无效的文件内容，无法解析为图像'));
      }
    };
    
    reader.onerror = (event) => {
      console.error('文件读取失败:', event);
      reject(new Error('读取文件失败，请检查文件是否损坏'));
    };
    
    reader.onabort = () => {
      console.error('文件读取被中止');
      reject(new Error('文件读取被中止'));
    };
    
    try {
      // 读取文件
      console.log('开始读取文件...');
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('启动文件读取时出错:', error);
      reject(new Error(`启动文件读取时出错: ${error instanceof Error ? error.message : String(error)}`));
    }
  });
}

export function loadImageFromUrl(url: string, canvasContext: CanvasContext): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!canvasContext.isValid()) {
      reject(new Error('Canvas or context is invalid'));
      return;
    }

    const canvas = canvasContext.getCanvas().value!;
    const ctx = canvasContext.getContext().value!;
    const undoRedoStore = useUndoRedoStore();
    
    const img = new Image();
    img.crossOrigin = 'anonymous'; // 允许跨域加载
    
    img.onload = () => {
      // 计算适当的缩放比例
      const containerWidth = canvas.clientWidth;
      const containerHeight = canvas.clientHeight;
      const imgRatio = img.width / img.height;
      const containerRatio = containerWidth / containerHeight;
      
      let drawWidth, drawHeight;
      if (imgRatio > containerRatio) {
        drawWidth = containerWidth * 0.9;
        drawHeight = drawWidth / imgRatio;
      } else {
        drawHeight = containerHeight * 0.9;
        drawWidth = drawHeight * imgRatio;
      }
      
      // 计算居中位置
      const x = (containerWidth - drawWidth) / 2;
      const y = (containerHeight - drawHeight) / 2;
      
      // 清除画布并绘制图像
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(0, 0, containerWidth, containerHeight);
      ctx.drawImage(img, x, y, drawWidth, drawHeight);
      
      // 保存到历史记录
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      undoRedoStore.saveCanvasState(imageData);
      
      resolve();
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image from URL'));
    };
    
    img.src = url;
  });
}