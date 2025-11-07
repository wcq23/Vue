// Varlet样式类型定义
export enum VarletStyle {
  md3Light = 'md3Light',
  md3Dark = 'md3Dark',
}

// 根据值获取枚举键
export function getEnumKeyByValue(enumObj: any, value: any): string | undefined {
  return Object.keys(enumObj).find(key => enumObj[key] === value);
}

// 获取Varlet样式的显示名称
export function getVarletStyleDisplay(style: VarletStyle): string {
  switch (style) {
    case VarletStyle.md3Light:
      return '明亮主题';
    case VarletStyle.md3Dark:
      return '暗黑主题';
    default:
      return '未知主题';
  }
}