export interface StatCardRow {
  label: string;
  value: string;
}

export interface StatCardItem {
  title: string;
  dotColor: string;
  rows: StatCardRow[];
}

export interface MonthlyFinanceItem {
  month: string;
  value: number;
  color: string;
}
