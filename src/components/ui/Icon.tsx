import {
  ArrowUpRight,
  Award,
  BarChart3,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  FileText,
  Globe,
  Layers,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
  type LucideProps,
} from 'lucide-react';
import type { IconName } from '@/types/siteConfig';

const ICON_MAP: Record<IconName, React.ComponentType<LucideProps>> = {
  sparkles: Sparkles,
  zap: Zap,
  shield: ShieldCheck,
  layers: Layers,
  'bar-chart': BarChart3,
  globe: Globe,
  clock: Clock,
  award: Award,
  'message-circle': MessageCircle,
  calendar: Calendar,
  'arrow-up-right': ArrowUpRight,
  compass: Compass,
  palette: Palette,
  cpu: Cpu,
  'check-circle': CheckCircle2,
  briefcase: Briefcase,
  'map-pin': MapPin,
  phone: Phone,
  'file-text': FileText,
  star: Star,
};

interface IconProps extends LucideProps {
  name: IconName;
}

export function Icon({ name, ...props }: IconProps) {
  const Component = ICON_MAP[name] ?? Sparkles;
  return <Component aria-hidden="true" {...props} />;
}
