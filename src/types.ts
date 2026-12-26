export type Category =
  | 'All'
  | 'Electrical'
  | 'Mechanical'
  | 'Civil'
  | 'Woodworking'
  | 'Dev'
  | 'AI/ML'
  | 'Financial'
  | 'General';

export type TabId = 'workbench' | 'tools' | 'jobpad' | 'settings';

export interface Tool {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  icon: string;
  color: string;
  category: Category;
  keywords?: string[];
  isDevLab?: boolean;
}
