import {
  DEFAULT_PATHOLOGY_OPTIONS,
  DEPARTMENT_OPTIONS,
  EDUCATION_OPTIONS,
  ETHNICITY_OPTIONS,
  NATIONALITY_OPTIONS,
  OCCUPATION_OPTIONS,
  RECEIVER_OPTIONS,
  SALES_STAFF_OPTIONS,
  SENDER_OPTIONS,
  SERVICE_PACKAGE_OPTIONS,
  TECHNICIAN_OPTIONS,
} from "../mocks/customer.mock";
import { useCustomerStore } from "../store/customerStore";
import type { CustomerRecord } from "../types/customer.types";

export const customerService = {
  getPathologyOptions: () => DEFAULT_PATHOLOGY_OPTIONS,
  getNationalityOptions: () => NATIONALITY_OPTIONS,
  getEthnicityOptions: () => ETHNICITY_OPTIONS,
  getOccupationOptions: () => OCCUPATION_OPTIONS,
  getEducationOptions: () => EDUCATION_OPTIONS,
  getServicePackageOptions: () => SERVICE_PACKAGE_OPTIONS,
  getTechnicianOptions: () => TECHNICIAN_OPTIONS,
  getReceiverOptions: () => RECEIVER_OPTIONS,
  getSalesStaffOptions: () => SALES_STAFF_OPTIONS,
  getDepartmentOptions: () => DEPARTMENT_OPTIONS,
  getSenderOptions: () => SENDER_OPTIONS,
  async fetchCustomers(): Promise<CustomerRecord[]> {
    return Promise.resolve(useCustomerStore.getState().customers);
  },
};
