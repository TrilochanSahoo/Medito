import type { LucideIcon } from 'lucide-react-native';

type AppIconProps = {
  icon: LucideIcon;
  size?: number;
  color: string;
  strokeWidth?: number;
  fill?: string;
};

export function AppIcon({ icon: Icon, size = 22, color, strokeWidth = 2, fill = 'none' }: AppIconProps) {
  return <Icon size={size} color={color} strokeWidth={strokeWidth} fill={fill} />;
}
