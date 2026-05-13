// src/core/stores/useTransactionStore.ts
import { create } from "zustand";

export type TransactionType = "IN" | "OUT";

export interface Transaction {
  TransactionID: number;
  ItemID: number;
  WarehouseID: number;
  TransactionType: TransactionType;
  Quantity: number;
  BatchNumber?: string;
  ExpiryDate?: string;
  TransactionDate: string;
  UserID: number;
}

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  // إضافة عملية جديدة
  addTransaction: (
    transaction: Omit<Transaction, "TransactionID" | "TransactionDate">,
  ) => void;
  // حساب الرصيد الحالي لصنف معين في مستودع معين
  getItemBalance: (itemId: number, warehouseId?: number) => number;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: false,

  addTransaction: (data) => {
    const newTransaction: Transaction = {
      ...data,
      TransactionID: Date.now(),
      TransactionDate: new Date().toISOString(),
    };

    set((state) => ({
      transactions: [newTransaction, ...state.transactions],
    }));
  },

  getItemBalance: (itemId, warehouseId) => {
    const { transactions } = get();
    return transactions
      .filter(
        (t) =>
          t.ItemID === itemId &&
          (warehouseId ? t.WarehouseID === warehouseId : true),
      )
      .reduce((acc, t) => {
        return t.TransactionType === "IN" ? acc + t.Quantity : acc - t.Quantity;
      }, 0);
  },
}));
