export interface Category {
  categoryID: number;
  categoryName: string;
  description: string;
  parentCategoryID: number | null;
  createdAt?: string;
  parentCategoryName?: string;
  itemsCount?: number;
}