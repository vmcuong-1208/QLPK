import {
  MAX_FINANCE,
  MONTHLY_FINANCE,
  STAT_CARDS,
} from "../mocks/dashboard.mock";
import type {
  MonthlyFinanceItem,
  StatCardItem,
} from "../types/dashboard.types";

export const dashboardService = {
  getDashboardStats: (): StatCardItem[] => STAT_CARDS,
  getMonthlyFinance: (): MonthlyFinanceItem[] => MONTHLY_FINANCE,
  getMaxFinance: (): number => MAX_FINANCE,
};
