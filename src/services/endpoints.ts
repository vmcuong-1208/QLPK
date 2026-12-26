export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    PROFILE: "/auth/profile",
  },
  USERS: {
    LIST: "/users",
    DETAIL: (id: number | string) => `/users/${id}`,
  },
  CUSTOMERS: {
    LIST: "/customers",
    DETAIL: (id: number | string) => `/customers/${id}`,
    CATALOGS: "/customers/catalogs",
  },
  ICD: {
    LIST: "/icd",
  },
  PATHOLOGIES: {
    LIST: "/pathologies",
  },
  DASHBOARD: {
    STATS: "/dashboard/stats",
    MONTHLY_FINANCE: "/dashboard/monthly-finance",
  },
  HISWEB: {
    SEARCH_SAMPLE_FORM: "/HISWEB/search-sample-form",
    UPSERT_SAMPLE_FORM: "/HISWEB/upsert-sample-form",
    DELETE_SAMPLE_FORM: "/HISWEB/delete-sample-form",
    SEARCH_SAMPLE_FORM_ITEM: "/HISWEB/search-sample-form-item",
    UPSERT_SAMPLE_FORM_ITEM: "/HISWEB/upsert-sample-form-item",
    DELETE_SAMPLE_FORM_ITEM: "/HISWEB/delete-sample-form-item",
    SEARCH_PRODUCT: "/HISWEB/search-product",
  },
} as const;
