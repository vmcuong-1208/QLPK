import { ICD_LIST } from "../mocks/icd.mock";
import type { IcdItem } from "../types/icd.types";

export const icdService = {
  getIcdList: (): IcdItem[] => {
    return ICD_LIST;
  },
};
