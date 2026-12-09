import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CustomerRecord } from "../types/customer.types";

export type { CustomerRecord };

interface CustomerState {
  customers: CustomerRecord[];
  addCustomer: (record: CustomerRecord) => void;
  updateCustomer: (record: CustomerRecord) => void;
  deleteCustomer: (key: string) => void;
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      customers: [],

      addCustomer: (record) =>
        set((state) => ({
          customers: [record, ...state.customers],
        })),

      updateCustomer: (record) =>
        set((state) => ({
          customers: state.customers.map((item) =>
            item.key === record.key ? record : item,
          ),
        })),

      deleteCustomer: (key) =>
        set((state) => ({
          customers: state.customers.filter((item) => item.key !== key),
        })),
    }),
    {
      name: "customer-storage",
    },
  ),
);
