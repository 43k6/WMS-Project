// export interface WarehouseStock {
//   WarehouseStockID: number;
//   WarehouseID: number;
//   ItemID: number;
//   Quantity: number;
//   BatchNumber: string;
//   ActualCost: number;
//   ProductionDate: Date;
//   ExpiryDate: Date;
//   CreatedAt: Date;
//   CreatedBy: number;
// }

export interface WarehouseStock {
  warehouseStockID: number;
  warehouseID: number;
  itemID: number;
  quantity: number;
  batchNumber: string;
  actualCost: number;
  productionDate: string;
  expiryDate: string;
  createdAt: Date;
  createdBy: number;
}