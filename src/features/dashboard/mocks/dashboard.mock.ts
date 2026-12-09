import type { MonthlyFinanceItem, StatCardItem } from "../types/dashboard.types";

export const STAT_CARDS: StatCardItem[] = [
  {
    title: "KHÁCH HÀNG",
    dotColor: "#1677ff",
    rows: [
      { label: "Khách hàng năm", value: "18" },
      { label: "Khách hàng hoàn thành", value: "0/0" },
    ],
  },
  {
    title: "HỒ SƠ",
    dotColor: "#fa8c16",
    rows: [
      { label: "Hồ sơ năm", value: "18" },
      { label: "Hồ sơ tháng", value: "0" },
    ],
  },
  {
    title: "HIỆU SUẤT",
    dotColor: "#52c41a",
    rows: [
      { label: "Dịch vụ hoàn thành", value: "0/0" },
      { label: "Hiệu suất hiện tại", value: "0%" },
    ],
  },
  {
    title: "KHÁC",
    dotColor: "#1677ff",
    rows: [
      { label: "Số lượt khám", value: "0" },
      { label: "Hồ sơ cận lâm sàng", value: "0" },
      { label: "Hồ sơ bình quân ngày", value: "0" },
    ],
  },
];

export const MONTHLY_FINANCE: MonthlyFinanceItem[] = [
  { month: "Tháng 1", value: 0, color: "#e2e8f0" },
  { month: "Tháng 2", value: 0, color: "#e2e8f0" },
  { month: "Tháng 3", value: 0, color: "#e2e8f0" },
  { month: "Tháng 4", value: 0, color: "#e2e8f0" },
  { month: "Tháng 5", value: 0, color: "#e2e8f0" },
  { month: "Tháng 6", value: 0, color: "#e2e8f0" },
  { month: "Tháng 7", value: 26180000, color: "#ff7a45" },
  { month: "Tháng 8", value: 110875000, color: "#ff4d4f" },
  { month: "Tháng 9", value: 38827972, color: "#eb2f96" },
  { month: "Tháng 10", value: 33150000, color: "#722ed1" },
  { month: "Tháng 11", value: 0, color: "#e2e8f0" },
  { month: "Tháng 12", value: 0, color: "#e2e8f0" },
];

export const MAX_FINANCE = 120000000;
