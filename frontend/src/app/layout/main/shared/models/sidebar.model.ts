export interface SidebarNavItem {
  label: string;
  icon: string;
  route?: string;
  badge?: string | number;
  active?: boolean;
}

export type SidenavMode = 'side' | 'over';
