import {
  BANK_OPTIONS,
  CURRENCY_OPTIONS,
  type BankOption,
  type CurrencyOption,
} from "../mocks/payment.mock";

export const paymentService = {
  async fetchBanks(): Promise<BankOption[]> {
    // Sau này thay bằng: return apiClient.get(ENDPOINTS.PAYMENT.BANKS);
    return Promise.resolve(BANK_OPTIONS);
  },

  async fetchCurrencies(): Promise<CurrencyOption[]> {
    // Sau này thay bằng: return apiClient.get(ENDPOINTS.PAYMENT.CURRENCIES);
    return Promise.resolve(CURRENCY_OPTIONS);
  },
};
