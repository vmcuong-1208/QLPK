import { isValidElement } from "react";
import type { ColumnsType } from "antd/es/table";

export interface ColumnConfigOption {
  key: string;
  label: string;
}

export function getColumnConfigOptions<T>(
  columns: ColumnsType<T>,
  excludeKeys: string[] = ["actions", "settings"],
): ColumnConfigOption[] {
  return columns
    .filter((col) => col.key && !excludeKeys.includes(String(col.key)))
    .map((col) => {
      let label = String(col.key);
      if (typeof col.title === "string") {
        label = col.title;
      } else if (
        isValidElement<{ title?: string }>(col.title) &&
        typeof col.title.props?.title === "string"
      ) {
        label = col.title.props.title;
      }
      return { key: String(col.key), label };
    });
}
