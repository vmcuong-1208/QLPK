export interface BankOption {
  label: string;
  value: string;
}

export interface CurrencyOption {
  label: string;
  value: string;
  rate: number;
}

export const BANK_OPTIONS: BankOption[] = [
  { label: "Vietcombank", value: "Vietcombank" },
  { label: "Techcombank", value: "Techcombank" },
  { label: "MB Bank", value: "MB Bank" },
  { label: "VPBank", value: "VPBank" },
  { label: "ACB", value: "ACB" },
  { label: "BIDV", value: "BIDV" },
];

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { label: "VND", value: "VND", rate: 1 },
  { label: "USD", value: "USD", rate: 25400 },
  { label: "EUR", value: "EUR", rate: 27200 },
];
