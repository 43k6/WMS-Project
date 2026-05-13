export interface Item {
  itemID: number;
  itemName: string;
  barcode: string;
  unitID: number;
  categoryID: number;
  reorderPoint: number;
  averageCost: number;
  isActive: boolean;
  isExpiryRelated: boolean;
  createdAt?: string;
  createdBy?: number;
}
