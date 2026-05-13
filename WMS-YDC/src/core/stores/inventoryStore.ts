import { create } from 'zustand';

export interface WarehouseBalance {
  warehouseId: string;
  warehouseName: string;
  quantity: number;
}

export interface BatchDetail {
  batchNo: string;
  expiryDate: string;
  quantity: number;
  warehouseId: string;
}

export interface InventoryItem {
  id: string;
  itemName: string;
  intCode: string;
  unit: 'piece' | 'kg' | 'liter' | 'box' | 'pack';
  category: 'electronics' | 'furniture' | 'clothing' | 'food' | 'raw' | 'other';
  reorderPoint: number;
  initialCost: number;
  currentBalance: number;
  warehouseBalances: WarehouseBalance[];
  batchDetails: BatchDetail[];
  createdAt: string;
  updatedAt: string;
}

interface InventoryState {
  items: InventoryItem[];
  isLoading: boolean;
  selectedItem: InventoryItem | null;
  searchQuery: string;
  categoryFilter: string;
  addItem: (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteItem: (id: string) => void;
  setSelectedItem: (item: InventoryItem | null) => void;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: string) => void;
  isCodeDuplicate: (code: string, excludeId?: string) => boolean;
}

// Sample data for demonstration
const sampleItems: InventoryItem[] = [
  {
    id: '1',
    itemName: 'Laptop Dell XPS 15',
    intCode: 'ELEC-001',
    unit: 'piece',
    category: 'electronics',
    reorderPoint: 10,
    initialCost: 1299.99,
    currentBalance: 45,
    warehouseBalances: [
      { warehouseId: 'wh1', warehouseName: 'Main Warehouse', quantity: 30 },
      { warehouseId: 'wh2', warehouseName: 'Branch A', quantity: 15 },
    ],
    batchDetails: [
      { batchNo: 'BT-2024-001', expiryDate: '2026-12-31', quantity: 25, warehouseId: 'wh1' },
      { batchNo: 'BT-2024-002', expiryDate: '2027-06-30', quantity: 20, warehouseId: 'wh2' },
    ],
    createdAt: '2024-01-15',
    updatedAt: '2024-01-20',
  },
  {
    id: '2',
    itemName: 'Office Chair Ergonomic',
    intCode: 'FURN-001',
    unit: 'piece',
    category: 'furniture',
    reorderPoint: 20,
    initialCost: 299.99,
    currentBalance: 8,
    warehouseBalances: [
      { warehouseId: 'wh1', warehouseName: 'Main Warehouse', quantity: 5 },
      { warehouseId: 'wh3', warehouseName: 'Branch B', quantity: 3 },
    ],
    batchDetails: [],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-18',
  },
  {
    id: '3',
    itemName: 'Organic Coffee Beans',
    intCode: 'FOOD-001',
    unit: 'kg',
    category: 'food',
    reorderPoint: 50,
    initialCost: 24.99,
    currentBalance: 120,
    warehouseBalances: [
      { warehouseId: 'wh1', warehouseName: 'Main Warehouse', quantity: 80 },
      { warehouseId: 'wh2', warehouseName: 'Branch A', quantity: 40 },
    ],
    batchDetails: [
      { batchNo: 'CF-2024-001', expiryDate: '2024-06-30', quantity: 50, warehouseId: 'wh1' },
      { batchNo: 'CF-2024-002', expiryDate: '2024-08-15', quantity: 70, warehouseId: 'wh2' },
    ],
    createdAt: '2024-02-01',
    updatedAt: '2024-02-05',
  },
  {
    id: '4',
    itemName: 'Steel Rods 12mm',
    intCode: 'RAW-001',
    unit: 'piece',
    category: 'raw',
    reorderPoint: 100,
    initialCost: 15.50,
    currentBalance: 500,
    warehouseBalances: [
      { warehouseId: 'wh1', warehouseName: 'Main Warehouse', quantity: 350 },
      { warehouseId: 'wh3', warehouseName: 'Branch B', quantity: 150 },
    ],
    batchDetails: [],
    createdAt: '2024-01-25',
    updatedAt: '2024-02-10',
  },
  {
    id: '5',
    itemName: 'Cotton T-Shirts (L)',
    intCode: 'CLTH-001',
    unit: 'piece',
    category: 'clothing',
    reorderPoint: 30,
    initialCost: 12.99,
    currentBalance: 25,
    warehouseBalances: [
      { warehouseId: 'wh2', warehouseName: 'Branch A', quantity: 25 },
    ],
    batchDetails: [],
    createdAt: '2024-02-08',
    updatedAt: '2024-02-12',
  },
];

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: sampleItems,
  isLoading: false,
  selectedItem: null,
  searchQuery: '',
  categoryFilter: 'all',

  addItem: (item) =>
    set((state) => ({
      items: [
        ...state.items,
        {
          ...item,
          id: Date.now().toString(),
          createdAt: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString().split('T')[0],
        },
      ],
    })),

  updateItem: (id, updatedItem) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id
          ? { ...item, ...updatedItem, updatedAt: new Date().toISOString().split('T')[0] }
          : item
      ),
    })),

  deleteItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),

  setSelectedItem: (item) => set({ selectedItem: item }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setCategoryFilter: (category) => set({ categoryFilter: category }),

  isCodeDuplicate: (code, excludeId) => {
    const items = get().items;
    return items.some((item) => item.intCode === code && item.id !== excludeId);
  },
}));
