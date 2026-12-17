import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Banknote,
  BarChart3,
  Bell,
  Bot,
  Building2,
  ChartNoAxesCombined,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Grid2X2,
  Landmark,
  Menu,
  Maximize,
  Minimize,
  Minus,
  Newspaper,
  Search,
  Pause,
  Play,
  Star,
  TrendingUp,
  TrendingUpDown,
  UserRound,
  X,
} from 'lucide-react'
import type { LucideProps } from 'lucide-react'

const icons = {
  back: ArrowLeft,
  forward: ArrowRight,
  arrow: ArrowUpRight,
  arrowDown: ArrowDownRight,
  cash: Banknote,
  orders: ClipboardList,
  trade: TrendingUpDown,
  volume: BarChart3,
  bell: Bell,
  bot: Bot,
  company: Building2,
  chart: ChartNoAxesCombined,
  chevron: ChevronRight,
  value: CircleDollarSign,
  heatmap: Grid2X2,
  fund: Landmark,
  menu: Menu,
  expand: Maximize,
  collapse: Minimize,
  minus: Minus,
  pause: Pause,
  play: Play,
  news: Newspaper,
  search: Search,
  star: Star,
  trend: TrendingUp,
  user: UserRound,
  close: X,
} as const

export type AppIconName = keyof typeof icons

export function AppIcon({ name, size = 20, ...props }: LucideProps & { name: AppIconName }) {
  const Icon = icons[name]
  return <Icon aria-hidden="true" size={size} {...props} />
}
