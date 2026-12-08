import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CustomerRecord {
  key: string;
  patientCode?: string;
  fullName: string;
  gender: string;
  dob: string;
  phone: string;
  age: number;
  address: string;
  email: string;
  registeredAt: string;
  avatarUrl?: string;
  bhytFrontUrl?: string;
  bhytBackUrl?: string;
  extraFields?: Record<string, unknown>;
}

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
