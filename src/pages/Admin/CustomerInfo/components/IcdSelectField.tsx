import { useState } from "react";
import {
  CloseOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
  StarFilled,
  StarOutlined,
} from "@ant-design/icons";
import { Badge, Button, Empty, Popover, Select, Tag, Tooltip } from "antd";
import { icdService } from "@/features/customers/services/icdService";
import type { IcdItem } from "@/features/customers/types/icd.types";

const ICD_LIST = icdService.getIcdList();

interface IcdSelectFieldProps {
  value?: string[];
  onChange?: (val: string[]) => void;
}

export function IcdSelectField({ value = [], onChange }: IcdSelectFieldProps) {
  const [primaryCode, setPrimaryCode] = useState<string | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const selectedItems = value
    .map((code) => ICD_LIST.find((item) => item.code === code))
    .filter((item): item is IcdItem => Boolean(item));

  const effectivePrimary =
    primaryCode && value.includes(primaryCode) ? primaryCode : value[0] || null;

  const handleSelectChange = (nextValues: string[]) => {
    onChange?.(nextValues);
    if (nextValues.length === 0) {
      setPrimaryCode(null);
    } else if (!primaryCode || !nextValues.includes(primaryCode)) {
      setPrimaryCode(nextValues[0]);
    }
  };

  const handleSetPrimary = (code: string) => {
    if (!value.includes(code)) {
      onChange?.([...value, code]);
    }
    setPrimaryCode(code);
  };

  const handleRemoveOne = (code: string) => {
    const next = value.filter((c) => c !== code);
    handleSelectChange(next);
  };

  const handleClearAll = () => {
    onChange?.([]);
    setPrimaryCode(null);
  };

  return (
    <div className="flex items-center gap-1 w-full">
      <Select
        mode="multiple"
        allowClear
        showSearch
        className="flex-1 min-w-0"
        value={value}
        onChange={handleSelectChange}
        placeholder="Chọn ICD chính & phụ..."
        optionFilterProp="searchText"
        maxTagCount="responsive"
        tagRender={({ label, value: tagValue, closable, onClose }) => {
          const isPrimary = tagValue === effectivePrimary;
          return (
            <span
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className={`inline-flex items-center gap-1 px-2 py-0.5 mr-1 rounded border text-[11px] ${
                isPrimary
                  ? "border-blue-300 bg-blue-50 text-blue-600 font-medium"
                  : "border-slate-200 bg-slate-100 text-slate-700"
              }`}
            >
              <span>{label}</span>
              {closable && (
                <CloseOutlined
                  onClick={onClose}
                  className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer"
                />
              )}
            </span>
          );
        }}
        suffixIcon={
          <Tooltip title="Làm mới">
            <ReloadOutlined
              className="text-slate-400 hover:text-blue-500 cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            />
          </Tooltip>
        }
        
        popupRender={(menu) => (
          <div>
            <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-500 uppercase border-b border-slate-100">
              KẾT QUẢ PHÙ HỢP ({ICD_LIST.length})
            </div>
            {menu}
            <div className="px-3 py-1.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span>
                Đã chọn <strong>{value.length}</strong> ICD
                {effectivePrimary && (
                  <span className="ml-1 text-blue-600">
                    (Chính: [{effectivePrimary}])
                  </span>
                )}
              </span>
              {value.length > 0 && (
                <Button
                  type="link"
                  danger
                  size="small"
                  className="p-0! h-auto! text-xs"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleClearAll}
                >
                  Xóa tất cả
                </Button>
              )}
            </div>
          </div>
        )}
        options={ICD_LIST.map((item) => ({
          value: item.code,
          label: `[${item.code}] ${item.name}`,
          searchText: `${item.code} ${item.name} ${item.subName}`,
          icd: item,
        }))}
        optionRender={(option) => {
          const item = option.data.icd as IcdItem;
          const isPrimary = effectivePrimary === item.code;
          return (
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="min-w-0 flex-1 truncate">
                <span className="text-blue-600 font-medium">[{item.code}]</span>{" "}
                <span className="text-slate-700">{item.name}</span>
              </div>
              <Button
                size="small"
                type={isPrimary ? "primary" : "default"}
                ghost={isPrimary}
                icon={isPrimary ? <StarFilled /> : <StarOutlined />}
                className="shrink-0 text-xs!"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSetPrimary(item.code);
                }}
              >
                {isPrimary ? "Chính" : "Đặt chính"}
              </Button>
            </div>
          );
        }}
      />

      <Popover
        trigger="click"
        placement="bottomRight"
        open={popoverOpen}
        onOpenChange={setPopoverOpen}
        content={
          <div className="w-[360px]">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-semibold text-slate-700 text-xs uppercase flex items-center gap-1.5">
                <EyeOutlined className="text-blue-600" />
                ICD ĐÃ CHỌN ({selectedItems.length})
              </span>
              {selectedItems.length > 0 && (
                <Button
                  type="link"
                  danger
                  size="small"
                  className="p-0! h-auto! text-xs"
                  onClick={handleClearAll}
                >
                  Xóa tất cả
                </Button>
              )}
            </div>

            <div className="max-h-[240px] overflow-y-auto py-2 flex flex-col gap-2">
              {selectedItems.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="Chưa chọn mã ICD nào"
                />
              ) : (
                selectedItems.map((item) => {
                  const isPrimary = effectivePrimary === item.code;
                  return (
                    <div
                      key={item.code}
                      className={`p-2 rounded-md border flex items-start justify-between gap-2 ${
                        isPrimary
                          ? "bg-blue-50/60 border-blue-200"
                          : "bg-white border-slate-100"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-blue-600 font-semibold text-xs">
                            [{item.code}]
                          </span>
                          <span className="text-slate-800 text-xs font-medium">
                            {item.name}
                          </span>
                          {isPrimary && (
                            <Tag color="blue" className="m-0! text-[10px]!">
                              ★ Chính
                            </Tag>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 italic mt-0.5 truncate">
                          {item.subName}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {!isPrimary && (
                          <Button
                            size="small"
                            icon={<StarOutlined />}
                            className="text-xs!"
                            onClick={() => handleSetPrimary(item.code)}
                          >
                            Chính
                          </Button>
                        )}
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => handleRemoveOne(item.code)}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <Button
                type="primary"
                size="small"
                onClick={() => setPopoverOpen(false)}
              >
                Đóng
              </Button>
            </div>
          </div>
        }
      >
        <Badge count={value.length} size="small" color="#1677ff" offset={[-2, 2]}>
          <Button
            type="primary"
            icon={<EyeOutlined />}
            className="bg-blue-700! hover:bg-blue-800! border-blue-700!"
          />
        </Badge>
      </Popover>
    </div>
  );
}
