import { SettingOutlined } from "@ant-design/icons";
import { Button, Checkbox, Popover } from "antd";
import type { ColumnConfigOption } from "./columnConfig.utils";

interface ColumnConfigPopoverProps {
  options: ColumnConfigOption[];
  value: string[];
  onChange: (next: string[]) => void;
}

export function ColumnConfigPopover({
  options,
  value,
  onChange,
}: ColumnConfigPopoverProps) {
  return (
    <Popover
      trigger="hover"
      placement="bottomRight"
      title={<span className="font-semibold">Cấu hình cột</span>}
      content={
        <div className="flex flex-col gap-2 min-w-[170px] max-h-[280px] overflow-y-auto">
          <Checkbox.Group
            value={value}
            onChange={(vals) => onChange(vals as string[])}
            className="flex flex-col gap-0.5 [&_.ant-checkbox+span]:ps-1.5!"
          >
            {options.map((col) => (
              <Checkbox key={col.key} value={col.key}>
                {col.label}
              </Checkbox>
            ))}
          </Checkbox.Group>
          <div className="pt-2 border-t border-slate-100 flex justify-center">
            <Button
              size="small"
              onClick={() => onChange(options.map((c) => c.key))}
            >
              Đặt lại
            </Button>
          </div>
        </div>
      }
    >
      <SettingOutlined className="cursor-pointer" />
    </Popover>
  );
}
