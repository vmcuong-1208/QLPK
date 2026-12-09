import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MOCK_RECORDS } from "../mocks/record.mock";
import type { MedicalRecord } from "../types/record.types";

interface RecordState {
  records: MedicalRecord[];
  addRecord: (record: MedicalRecord) => void;
  updateRecord: (record: MedicalRecord) => void;
  deleteRecord: (key: string) => void;
}

export const useRecordStore = create<RecordState>()(
  persist(
    (set) => ({
      records: MOCK_RECORDS,

      addRecord: (record) =>
        set((state) => ({
          records: [record, ...state.records],
        })),

      updateRecord: (record) =>
        set((state) => ({
          records: state.records.map((item) =>
            item.key === record.key ? record : item,
          ),
        })),

      deleteRecord: (key) =>
        set((state) => ({
          records: state.records.filter((item) => item.key !== key),
        })),
    }),
    {
      name: "medical-records-storage",
    },
  ),
);
