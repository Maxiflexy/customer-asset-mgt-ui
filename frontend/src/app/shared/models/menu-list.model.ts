export interface MenuItem {
  id: string;
  icon: string;
  label: string;
  external?: boolean;
  route?: string;
  link?: string;
  target?: '_blank' | '_self';
  badge?: string;
  badgeStatus?: 'success' | 'submitted' | 'pending' | 'warning' | 'error';
}
