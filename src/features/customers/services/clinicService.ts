import {
  CATEGORY_TYPE_CONFIG,
  SERVICE_CATALOG,
  type CatalogServiceItem,
  type ServiceCategoryType,
} from "../mocks/serviceCatalog.mock";
import {
  CLINIC_DEPARTMENTS,
  CLINIC_RECEIVERS,
  CLINIC_SALES_STAFF,
  CLINIC_SENDERS,
  type ClinicReceiverItem,
  type ClinicSenderItem,
} from "../mocks/clinicStaff.mock";

export type ServiceCategoryConfig = Record<
  ServiceCategoryType,
  { placeholder: string; options: { label: string; value: string }[] }
>;

export const clinicService = {
  async fetchServiceCatalog(): Promise<CatalogServiceItem[]> {
    return Promise.resolve(SERVICE_CATALOG);
  },

  async fetchServiceCategoryConfig(): Promise<ServiceCategoryConfig> {
    return Promise.resolve(CATEGORY_TYPE_CONFIG);
  },

  async fetchDepartments(): Promise<{ label: string; value: string }[]> {
    return Promise.resolve(CLINIC_DEPARTMENTS);
  },

  async fetchReceivers(): Promise<ClinicReceiverItem[]> {
    return Promise.resolve(CLINIC_RECEIVERS);
  },

  async fetchSalesStaff(): Promise<{ label: string; value: string }[]> {
    return Promise.resolve(CLINIC_SALES_STAFF);
  },

  async fetchSenders(): Promise<ClinicSenderItem[]> {
    return Promise.resolve(CLINIC_SENDERS);
  },
};
