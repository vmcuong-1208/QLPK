export type TextOperator =
  | "contains"
  | "notEquals"
  | "startsWith"
  | "endsWith"
  | "notContains";

export interface ColumnFilterState {
  selectedValues: string[];
  operator: TextOperator;
  textValue: string;
}

export const DEFAULT_COLUMN_FILTER: ColumnFilterState = {
  selectedValues: [],
  operator: "contains",
  textValue: "",
};

export function isColumnFilterActive(state?: ColumnFilterState): boolean {
  if (!state) return false;
  return state.selectedValues.length > 0 || state.textValue.trim() !== "";
}

export function matchesColumnFilter(
  rawValue: unknown,
  state?: ColumnFilterState,
): boolean {
  if (!state) return true;
  const str = String(rawValue ?? "").trim();

  if (state.selectedValues.length > 0 && !state.selectedValues.includes(str)) {
    return false;
  }

  const query = state.textValue.trim().toLowerCase();
  if (query !== "") {
    const target = str.toLowerCase();
    switch (state.operator) {
      case "contains":
        return target.includes(query);
      case "notEquals":
        return target !== query;
      case "startsWith":
        return target.startsWith(query);
      case "endsWith":
        return target.endsWith(query);
      case "notContains":
        return !target.includes(query);
    }
  }

  return true;
}
