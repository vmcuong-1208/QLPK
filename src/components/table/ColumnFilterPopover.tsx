import { useMemo, useState } from "react";
import { FilterFilled, SearchOutlined } from "@ant-design/icons";
import { Button, Checkbox, Input, Popover, Select, Tabs } from "antd";
import {
  type ColumnFilterState,
  DEFAULT_COLUMN_FILTER,
  isColumnFilterActive,
} from "./columnFilter.utils";

interface ColumnFilterPopoverProps {
  title: string;
  values: string[];
  value?: ColumnFilterState;
  onChange: (next: ColumnFilterState) => void;
}

export function ColumnFilterPopover({
  title,
  values,
  value = DEFAULT_COLUMN_FILTER,
  onChange,
}: ColumnFilterPopoverProps) {
  const [open, setOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");

  const uniqueValues = useMemo(() => {
    const set = new Set<string>();
    values.forEach((v) => {
      const trimmed = String(v ?? "").trim();
      if (trimmed) set.add(trimmed);
    });
    return Array.from(set);
  }, [values]);

  const filteredUnique = useMemo(() => {
    const q = searchVal.trim().toLowerCase();
    if (!q) return uniqueValues;
    return uniqueValues.filter((v) => v.toLowerCase().includes(q));
  }, [uniqueValues, searchVal]);

  const active = isColumnFilterActive(value);
  const allSelected =
    uniqueValues.length > 0 &&
    value.selectedValues.length === uniqueValues.length;
  const indeterminate =
    value.selectedValues.length > 0 &&
    value.selectedValues.length < uniqueValues.length;

  const handleToggleAll = () => {
    onChange({
      ...value,
      selectedValues: allSelected ? [] : [...uniqueValues],
    });
  };

  const handleReset = () => {
    setSearchVal("");
    onChange(DEFAULT_COLUMN_FILTER);
  };

  return (
    <div className="flex items-center justify-between gap-1.5 w-full">
      <span>{title}</span>
      <Popover
        trigger="click"
        placement="bottomRight"
        open={open}
        onOpenChange={setOpen}
        content={
          <div
            className="w-[240px]"
            onClick={(e) => e.stopPropagation()}
          >
            <Tabs
              defaultActiveKey="values"
              size="small"
              items={[
                {
                  key: "values",
                  label: "Giá trị",
                  children: (
                    <div className="flex flex-col gap-2">
                      <Input
                        size="small"
                        prefix={<SearchOutlined className="text-slate-400" />}
                        placeholder="Tìm giá trị..."
                        value={searchVal}
                        onChange={(e) => setSearchVal(e.target.value)}
                        allowClear
                      />
                      <div className="max-h-[160px] overflow-y-auto flex flex-col gap-1 py-1">
                        {filteredUnique.length === 0 ? (
                          <div className="text-xs text-slate-400 text-center py-3">
                            Không có kết quả
                          </div>
                        ) : (
                          <>
                            <Checkbox
                              checked={allSelected}
                              indeterminate={indeterminate}
                              onChange={handleToggleAll}
                            >
                              (All)
                            </Checkbox>
                            {filteredUnique.map((item) => (
                              <Checkbox
                                key={item}
                                checked={value.selectedValues.includes(item)}
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...value.selectedValues, item]
                                    : value.selectedValues.filter(
                                        (v) => v !== item,
                                      );
                                  onChange({ ...value, selectedValues: next });
                                }}
                              >
                                {item}
                              </Checkbox>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                  ),
                },
                {
                  key: "content",
                  label: "Nội dung",
                  children: (
                    <div className="flex flex-col gap-2 py-1">
                      <Select
                        size="small"
                        className="w-full"
                        value={value.operator}
                        onChange={(op) =>
                          onChange({ ...value, operator: op })
                        }
                        options={[
                          { label: "Chứa", value: "contains" },
                          { label: "Khác", value: "notEquals" },
                          { label: "Bắt đầu với", value: "startsWith" },
                          { label: "Kết thúc với", value: "endsWith" },
                          { label: "Không chứa", value: "notContains" },
                        ]}
                      />
                      <Input
                        size="small"
                        placeholder="Nhập giá trị..."
                        value={value.textValue}
                        onChange={(e) =>
                          onChange({ ...value, textValue: e.target.value })
                        }
                        allowClear
                      />
                    </div>
                  ),
                },
              ]}
            />
            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between">
              <Button size="small" onClick={handleReset}>
                Xóa lọc
              </Button>
              <Button size="small" onClick={() => setOpen(false)}>
                Đóng
              </Button>
            </div>
          </div>
        }
      >
        <span
          onClick={(e) => e.stopPropagation()}
          className={`inline-flex items-center justify-center w-5 h-5 rounded cursor-pointer transition-colors ${
            active
              ? "bg-slate-800 text-white"
              : "text-white/85 hover:text-white hover:bg-white/15"
          }`}
        >
          <FilterFilled style={{ fontSize: 11 }} />
        </span>
      </Popover>
    </div>
  );
}
