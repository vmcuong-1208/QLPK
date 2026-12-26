import { apiClient } from "@/services/apiClient";
import { ENDPOINTS } from "@/services/endpoints";
import type { IResponse } from "@/types/api.types";
import { MEDICATION_TEMPLATES_MOCK } from "../mocks/medication.mock";
import type {
  DeleteSampleFormItemPayload,
  DeleteSampleFormPayload,
  ProductDto,
  SampleForm,
  SampleFormDto,
  SampleFormItemDto,
  SearchProductParams,
  SearchSampleFormItemParams,
  SearchSampleFormParams,
  UpsertSampleFormItemPayload,
  UpsertSampleFormPayload,
} from "../types/medication.types";

function buildQueryString(params?: object): string {
  if (!params) return "";
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export const medicationService = {
  async fetchTemplates(): Promise<SampleForm[]> {
    return MEDICATION_TEMPLATES_MOCK;
  },

  async searchSampleForms(params?: SearchSampleFormParams) {
    const query = buildQueryString(params);
    return await apiClient.get<IResponse<SampleFormDto[]>>(
      `${ENDPOINTS.HISWEB.SEARCH_SAMPLE_FORM}${query}`,
    );
  },

  async upsertSampleForm(payload: UpsertSampleFormPayload) {
    return await apiClient.post<IResponse<SampleFormDto>>(
      ENDPOINTS.HISWEB.UPSERT_SAMPLE_FORM,
      payload,
    );
  },

  async deleteSampleForm(payload: DeleteSampleFormPayload) {
    return await apiClient.post<IResponse<unknown>>(
      ENDPOINTS.HISWEB.DELETE_SAMPLE_FORM,
      payload,
    );
  },

  async searchSampleFormItems(params?: SearchSampleFormItemParams) {
    const query = buildQueryString(params);
    return await apiClient.get<IResponse<SampleFormItemDto[]>>(
      `${ENDPOINTS.HISWEB.SEARCH_SAMPLE_FORM_ITEM}${query}`,
    );
  },

  async upsertSampleFormItem(payload: UpsertSampleFormItemPayload) {
    return await apiClient.post<IResponse<SampleFormItemDto>>(
      ENDPOINTS.HISWEB.UPSERT_SAMPLE_FORM_ITEM,
      payload,
    );
  },

  async deleteSampleFormItem(payload: DeleteSampleFormItemPayload) {
    return await apiClient.post<IResponse<unknown>>(
      ENDPOINTS.HISWEB.DELETE_SAMPLE_FORM_ITEM,
      payload,
    );
  },

  async searchProducts(params?: SearchProductParams) {
    const query = buildQueryString({
      flat_variant: true,
      type_id: "DP",
      ...params,
    });
    return await apiClient.get<IResponse<ProductDto[]>>(
      `${ENDPOINTS.HISWEB.SEARCH_PRODUCT}${query}`,
    );
  },
};


