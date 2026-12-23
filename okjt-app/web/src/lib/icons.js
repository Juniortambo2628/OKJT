import {
  Component, FileText, Gauge, GitBranch, Layout, Monitor, Palette, PenTool, RefreshCw, Rocket, Search, Server, ShoppingCart, Sparkles, TrendingUp, Users, Zap,
} from 'lucide-react';

/** The icons a service or a principle can be given in the dashboard, by name; any other name gets the first letter instead. */
const ICONS = {
  component: Component, filetext: FileText, gauge: Gauge, gitbranch: GitBranch, layout: Layout, monitor: Monitor, palette: Palette, pentool: PenTool,
  refreshcw: RefreshCw, rocket: Rocket, search: Search, server: Server, shoppingcart: ShoppingCart, sparkles: Sparkles, trendingup: TrendingUp, users: Users, zap: Zap,
};
export const iconOf = (name) => ICONS[String(name ?? '').toLowerCase().replace(/[^a-z]/g, '')];
