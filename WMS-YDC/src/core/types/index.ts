export type Theme = 'light' | 'dark' | 'system';
export type Language = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

export interface NavigationItem {
  id: string;
  label: string;
  path?: string;
  icon?: React.ComponentType<{ className?: string }>;
  children?: NavigationItem[];
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}
