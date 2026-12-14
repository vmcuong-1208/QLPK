import { useEffect, useState } from "react";
import {
  CloseOutlined,
  DollarOutlined,
  ExclamationCircleFilled,
  QuestionCircleOutlined,
  ReloadOutlined,
  SaveOutlined,
  SettingOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Drawer,
  InputNumber,
  Modal,
  Popover,
  Select,
  Space,
  Table,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  CLINIC_DEPARTMENTS,
  CLINIC_RECEIVERS,
  CLINIC_SENDERS,
} from "@/features/customers/mocks/clinicStaff.mock";
import { useRecordStore } from "@/features/customers/store/recordStore";
import type {
  MedicalRecord,
  RecordServiceItem,
} from "@/features/customers/types/record.types";

interface EditServicesDrawerProps {
  open: boolean;
  record: MedicalRecord | null;
  onClose: () => void;
}

interface EditableServiceRow extends RecordServiceItem {
  sender?: string;
  senderOrg?: string;
  senderDept?: string;
  extraDoctor?: string;
  extraDept?: string;
  performer?: string;
  performDept?: string;
  nurse?: string;
  consultant?: string;
  isDeleted: boolean;
}

const COLUMN_OPTIONS = [
  { key: "paid", label: "Thu tiền" },
  { key: "code", label: "Mã ND" },
  { key: "name", label: "Tên DV" },
  { key: "price", label: "Đơn giá" },
  { key: "surcharge", label: "Phụ thu" },
  { key: "quantity", label: "Số lượng" },
  { key: "sender", label: "Người gửi" },
  { key: "senderOrg", label: "Nơi gửi" },
  { key: "senderDept", label: "Khoa gửi" },
  { key: "extraDoctor", label: "Bác sĩ bổ sung" },
  { key: "extraDept", label: "Khoa bổ sung" },
  { key: "performer", label: "Người thực hiện" },
  { key: "performDept", label: "Khoa thực hiện" },
  { key: "technician", label: "Kỹ thuật viên" },
  { key: "nurse", label: "Điều dưỡng" },
  { key: "consultant", label: "Tư vấn" },
  { key: "isDeleted", label: "Xóa logic" },
];

export function EditServicesDrawer({
  open,
  record,
  onClose,
}: EditServicesDrawerProps) {
  const { updateRecord } = useRecordStore();
  const [rows, setRows] = useState<EditableServiceRow[]>([]);
  const [editAll, setEditAll] = useState(false);
  const [quickSender, setQuickSender] = useState<string | undefined>(undefined);
  const [quickExtraDoctor, setQuickExtraDoctor] = useState<string | undefined>(
    undefined,
  );
  const [quickPerformer, setQuickPerformer] = useState<string | undefined>(
    undefined,
  );
  const [quickTechnician, setQuickTechnician] = useState<string | undefined>(
    undefined,
  );
  const [visibleCols, setVisibleCols] = useState<string[]>(
    COLUMN_OPTIONS.map((c) => c.key),
  );

  const syncOnOpen = () => {
    const active = (record?.services || []).map((s) => ({
      ...s,
      sender: record?.sender || undefined,
      isDeleted: false,
    }));
    const deleted = (record?.deletedServices || []).map((s) => ({
      ...s,
      sender: record?.sender || undefined,
      isDeleted: true,
    }));
    setRows([...active, ...deleted]);
    setEditAll(false);
    setQuickSender(undefined);
    setQuickExtraDoctor(undefined);
    setQuickPerformer(undefined);
    setQuickTechnician(undefined);
  };

  const handleSave = () => {
    if (!record) return;
    const toBaseItem = (r: EditableServiceRow): RecordServiceItem => ({
      key: r.key,
      code: r.code,
      name: r.name,
      groupName: r.groupName,
      technician: r.technician,
      price: r.price,
      surcharge: r.surcharge,
      vat: r.vat,
      quantity: r.quantity,
      total: r.total,
    });
    const nextActive = rows.filter((r) => !r.isDeleted).map(toBaseItem);
    const nextDeleted = rows.filter((r) => r.isDeleted).map(toBaseItem);
    updateRecord({
      ...record,
      services: nextActive,
      deletedServices: nextDeleted,
      serviceCount: nextActive.length,
    });
    message.success("Cập nhật dịch vụ thành công!");
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F5") {
        e.preventDefault();
        syncOnOpen();
      } else if (e.key === "F8") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, rows, record]);

  const confirmClearQuickField = (
    field: "sender" | "extraDoctor" | "performer" | "technician",
    label: string,
    clearQuickState: () => void,
  ) => {
    Modal.confirm({
      centered: true,
      icon: <ExclamationCircleFilled className="text-amber-500!" />,
      title: `Bạn có chắc muốn xóa hết ${label}`,
      okText: "Đồng ý",
      cancelText: "Hủy bỏ",
      onOk: () => {
        clearQuickState();
        setRows((prev) =>
          prev.map((r) => {
            if (r.isDeleted) return r;
            if (field === "sender") {
              return {
                ...r,
                sender: undefined,
                senderOrg: undefined,
                senderDept: undefined,
              };
            }
            if (field === "extraDoctor") {
              return {
                ...r,
                extraDoctor: undefined,
                extraDept: undefined,
              };
            }
            if (field === "performer") {
              return {
                ...r,
                performer: undefined,
                performDept: undefined,
              };
            }
            return { ...r, technician: undefined };
          }),
        );
      },
    });
  };

  const applyQuickField = (
    field: "sender" | "extraDoctor" | "performer" | "technician",
    value: string | undefined,
    prevQuickValue?: string,
  ) => {
    if (!value) return;
    setRows((prev) =>
      prev.map((r) => {
        if (r.isDeleted) return r;
        if (!editAll && r[field] && r[field] !== prevQuickValue) return r;
        if (field === "sender") {
          const found = CLINIC_SENDERS.find((s) => s.name === value);
          return {
            ...r,
            sender: value,
            senderOrg: found?.organization || r.senderOrg,
            senderDept: found?.department || r.senderDept,
          };
        }
        if (field === "extraDoctor") {
          const found = CLINIC_RECEIVERS.find((s) => s.name === value);
          return {
            ...r,
            extraDoctor: value,
            extraDept: found?.department || r.extraDept,
          };
        }
        if (field === "performer") {
          const found = CLINIC_RECEIVERS.find((s) => s.name === value);
          return {
            ...r,
            performer: value,
            performDept: found?.department || r.performDept,
          };
        }
        return { ...r, [field]: value };
      }),
    );
  };

  const updateRowField = <K extends keyof EditableServiceRow>(
    key: string,
    field: K,
    value: EditableServiceRow[K],
  ) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.key !== key) return r;
        const next = { ...r, [field]: value };
        if (field === "surcharge" || field === "quantity") {
          const sub =
            next.price * (Number(next.quantity) || 1) +
            (Number(next.surcharge) || 0);
          next.total = Math.round(sub * (1 + (next.vat || 0) / 100));
        }
        if (field === "sender") {
          const found = CLINIC_SENDERS.find((s) => s.name === value);
          next.senderOrg = found?.organization || "";
          next.senderDept = found?.department || "";
        }
        return next;
      }),
    );
  };

  const staffOptions = CLINIC_RECEIVERS.map((r) => ({
    label: r.name,
    value: r.name,
    department: r.department,
  }));
  const renderStaffOption = (option: {
    data: { label?: string; department?: string };
  }) => (
    <div className="leading-tight py-0.5">
      <div className="text-[13px] font-medium text-slate-800">
        {option.data.label}
      </div>
      {option.data.department && (
        <div className="text-[11px] text-slate-400">
          Khoa: {option.data.department}
        </div>
      )}
    </div>
  );
  const senderOptions = CLINIC_SENDERS.map((s) => ({
    label: s.name,
    value: s.name,
    organization: s.organization,
  }));

  const renderSenderOption = (option: {
    data: { label?: string; organization?: string };
  }) => (
    <div className="leading-tight py-0.5">
      <div className="text-[13px] font-medium text-slate-800">
        {option.data.label}
      </div>
      {option.data.organization && (
        <div className="text-[11px] text-slate-400">
          {option.data.organization}
        </div>
      )}
    </div>
  );
  const isPaid = record?.paymentStatus === "paid";

  const columns: ColumnsType<EditableServiceRow> = (
    [
      {
        title: "Thu tiền",
        key: "paid",
        width: 75,
        align: "center" as const,
        render: (_: unknown, r: EditableServiceRow) =>
          !r.isDeleted && isPaid ? (
            <DollarOutlined style={{ color: "#059669", fontSize: 20 }} />
          ) : null,
      },
      {
        title: "Mã ND",
        dataIndex: "code",
        key: "code",
        width: 75,
        align: "center" as const,
      },
      {
        title: "Tên DV",
        dataIndex: "name",
        key: "name",
        width: 190,
        render: (name: string, r: EditableServiceRow) => (
          <div className="leading-tight">
            <div className="text-slate-800 font-semibold">{name}</div>
            {r.groupName && (
              <div className="text-[11px] text-slate-400">• {r.groupName}</div>
            )}
          </div>
        ),
      },
      {
        title: "Đơn giá",
        dataIndex: "price",
        key: "price",
        width: 95,
        align: "right" as const,
        render: (v: number) => v.toLocaleString("en-US"),
      },
      {
        title: "Phụ thu",
        dataIndex: "surcharge",
        key: "surcharge",
        width: 90,
        render: (v: number, r: EditableServiceRow) => (
          <InputNumber
            size="small"
            min={0}
            disabled={r.isDeleted}
            className="w-full"
            value={v}
            onChange={(val) => updateRowField(r.key, "surcharge", val ?? 0)}
          />
        ),
      },
      {
        title: "Số lượng",
        dataIndex: "quantity",
        key: "quantity",
        width: 80,
        render: (v: number, r: EditableServiceRow) => (
          <InputNumber
            size="small"
            min={1}
            disabled={r.isDeleted}
            className="w-full"
            value={v}
            onChange={(val) => updateRowField(r.key, "quantity", val ?? 1)}
          />
        ),
      },
      {
        title: "Người gửi",
        dataIndex: "sender",
        key: "sender",
        width: 200,
        render: (v: string | undefined, r: EditableServiceRow) => (
          <Select
            size="small"
            allowClear
            showSearch
            disabled={r.isDeleted}
            optionFilterProp="label"
            optionLabelProp="label"
            placeholder="Người gửi"
            className="w-full"
            value={v}
            options={senderOptions}
            optionRender={renderSenderOption}
            onChange={(val) => updateRowField(r.key, "sender", val)}
          />
        ),
      },
      {
        title: "Nơi gửi",
        dataIndex: "senderOrg",
        key: "senderOrg",
        width: 140,
        render: (v?: string) => v || "",
      },
      {
        title: "Khoa gửi",
        dataIndex: "senderDept",
        key: "senderDept",
        width: 145,
        render: (v?: string) => v || "",
      },
      {
        title: "Bác sĩ bổ sung",
        dataIndex: "extraDoctor",
        key: "extraDoctor",
        width: 200,
        render: (v: string | undefined, r: EditableServiceRow) => (
          <Select
            size="small"
            allowClear
            showSearch
            placeholder="Bác sĩ bổ sung"
            disabled={r.isDeleted}
            className="w-full"
            value={v}
            options={staffOptions}
            optionFilterProp="label"
            optionLabelProp="label"
            optionRender={renderStaffOption}
            onChange={(val) => updateRowField(r.key, "extraDoctor", val)}
          />
        ),
      },
      {
        title: "Khoa bổ sung",
        dataIndex: "extraDept",
        key: "extraDept",
        width: 200,
        render: (v: string | undefined, r: EditableServiceRow) => (
          <Select
            size="small"
            allowClear
            showSearch
            disabled={r.isDeleted}
            placeholder="Khoa bổ sung"
            className="w-full"
            value={v}
            options={CLINIC_DEPARTMENTS}
            onChange={(val) => updateRowField(r.key, "extraDept", val)}
          />
        ),
      },
      {
        title: "Người thực hiện",
        dataIndex: "performer",
        key: "performer",
        width: 200,
        render: (v: string | undefined, r: EditableServiceRow) => (
          <Select
            size="small"
            allowClear
            showSearch
            placeholder="Người thực hiện"
            disabled={r.isDeleted}
            className="w-full"
            value={v}
            options={staffOptions}
            optionFilterProp="label"
            optionLabelProp="label"
            optionRender={renderStaffOption}
            onChange={(val) => updateRowField(r.key, "performer", val)}
          />
        ),
      },
      {
        title: "Khoa thực hiện",
        dataIndex: "performDept",
        key: "performDept",
        width: 200,
        render: (v: string | undefined, r: EditableServiceRow) => (
          <Select
            size="small"
            allowClear
            showSearch
            disabled={r.isDeleted}
            placeholder="Khoa thực hiện"
            className="w-full"
            value={v}
            options={CLINIC_DEPARTMENTS}
            onChange={(val) => updateRowField(r.key, "performDept", val)}
          />
        ),
      },
      {
        title: "Kỹ thuật viên",
        dataIndex: "technician",
        key: "technician",
        width: 200,
        render: (v: string | undefined, r: EditableServiceRow) => (
          <Select
            size="small"
            allowClear
            showSearch
            placeholder="Kỹ thuật viên"
            disabled={r.isDeleted}
            className="w-full"
            value={v}
            options={staffOptions}
            optionFilterProp="label"
            optionLabelProp="label"
            optionRender={renderStaffOption}
            onChange={(val) => updateRowField(r.key, "technician", val)}
          />
        ),
      },
      {
        title: "Điều dưỡng",
        dataIndex: "nurse",
        key: "nurse",
        width: 200,
        render: (v: string | undefined, r: EditableServiceRow) => (
          <Select
            size="small"
            allowClear
            showSearch
            placeholder="Điều dưỡng"
            disabled={r.isDeleted}
            className="w-full"
            value={v}
            options={staffOptions}
            optionFilterProp="label"
            optionLabelProp="label"
            optionRender={renderStaffOption}
            onChange={(val) => updateRowField(r.key, "nurse", val)}
          />
        ),
      },
      {
        title: "Tư vấn",
        dataIndex: "consultant",
        key: "consultant",
        width: 200,
        render: (v: string | undefined, r: EditableServiceRow) => (
          <Select
            size="small"
            allowClear
            showSearch
            placeholder="Tư vấn"
            disabled={r.isDeleted}
            className="w-full"
            value={v}
            options={staffOptions}
            optionFilterProp="label"
            optionLabelProp="label"
            optionRender={renderStaffOption}
            onChange={(val) => updateRowField(r.key, "consultant", val)}
          />
        ),
      },
      {
        title: "Xóa logic",
        dataIndex: "isDeleted",
        key: "isDeleted",
        width: 80,
        align: "center" as const,
        render: (v: boolean, r: EditableServiceRow) => (
          <Checkbox
            checked={v}
            onChange={(e) =>
              updateRowField(r.key, "isDeleted", e.target.checked)
            }
          />
        ),
      },
      {
        title: "Thành tiền",
        dataIndex: "total",
        key: "total",
        width: 120,
        align: "right" as const,
        render: (v: number) => (
          <span className="font-normal text-slate-800">
            {v.toLocaleString("en-US")}
          </span>
        ),
      },
      {
        title: (
          <Popover
            trigger="hover"
            placement="bottomRight"
            title={<span className="font-semibold">Cấu hình cột</span>}
            content={
              <div className="flex flex-col gap-2 min-w-[170px] max-h-[280px] overflow-y-auto">
                <Checkbox.Group
                  value={visibleCols}
                  onChange={(vals) => setVisibleCols(vals as string[])}
                  className="flex flex-col gap-0.5 [&_.ant-checkbox+span]:ps-1.5!"
                >
                  {COLUMN_OPTIONS.map((col) => (
                    <Checkbox key={col.key} value={col.key}>
                      {col.label}
                    </Checkbox>
                  ))}
                </Checkbox.Group>
                <div className="pt-2 border-t border-slate-100 flex justify-center">
                  <Button
                    size="small"
                    onClick={() =>
                      setVisibleCols(COLUMN_OPTIONS.map((c) => c.key))
                    }
                  >
                    Đặt lại
                  </Button>
                </div>
              </div>
            }
          >
            <SettingOutlined className="cursor-pointer" />
          </Popover>
        ),
        key: "settings",
        width: 40,
        align: "center" as const,
        fixed: "right" as const,
        render: () => null,
      },
    ] as ColumnsType<EditableServiceRow>
  ).filter(
    (col) =>
      col.key === "settings" ||
      col.key === "total" ||
      visibleCols.includes(col.key as string),
  );

  return (
    <Drawer
      open={open}
      onClose={onClose}
      afterOpenChange={(isOpen) => {
        if (isOpen) syncOnOpen();
      }}
      placement="right"
      size="large"
      closable={false}
      styles={{ wrapper: { width: "100vw" }, body: { padding: "16px 20px" } }}
      title={
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={onClose}
              className="text-slate-600!"
            />
            <span className="w-7 h-7 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center">
              <TeamOutlined />
            </span>
            <span className="text-base font-semibold text-slate-800">
              Chỉnh sửa dịch vụ
            </span>
          </div>

          <Space size={8}>
            <Button
              shape="round"
              icon={<ReloadOutlined />}
              onClick={syncOnOpen}
            >
              F5 - Làm mới
            </Button>
            <Button
              type="primary"
              shape="round"
              icon={<SaveOutlined />}
              onClick={handleSave}
            >
              F8 - Lưu
            </Button>
            <Button
              shape="round"
              danger
              icon={<CloseOutlined />}
              onClick={onClose}
            >
              ESC - Thoát
            </Button>
          </Space>
        </div>
      }
    >
      <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
        <div className="px-4 py-2 font-semibold text-slate-800 text-sm border-b border-slate-200">
          Thông tin dịch vụ
        </div>

        {/* Khu vực Sửa nhanh thông tin dịch vụ */}
        <div className="p-3 flex flex-col gap-3">
          <div className="bg-blue-50 border border-blue-100 rounded-md px-3 py-1.5 flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              Sửa nhanh thông tin dịch vụ:
              <Tooltip title="Sửa tất cả sẽ thay thế tất cả, nếu không điền vào những dữ liệu ô trống">
                <QuestionCircleOutlined className="text-blue-500 cursor-pointer" />
              </Tooltip>
            </span>
            <Checkbox
              checked={editAll}
              onChange={(e) => setEditAll(e.target.checked)}
            >
              Sửa tất cả
            </Checkbox>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <div className="text-xs text-slate-600 mb-1">Người gửi</div>
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                optionLabelProp="label"
                className="w-full"
                placeholder="Chọn người gửi"
                value={quickSender}
                options={senderOptions}
                optionRender={renderSenderOption}
                onChange={(val) => {
                  if (!val) {
                    confirmClearQuickField("sender", "người gửi", () =>
                      setQuickSender(undefined),
                    );
                    return;
                  }
                  const prevVal = quickSender;
                  setQuickSender(val);
                  applyQuickField("sender", val, prevVal);
                }}
              />
            </div>
            <div>
              <div className="text-xs text-slate-600 mb-1">Bác sĩ bổ sung</div>
              <Select
                allowClear
                showSearch
                className="w-full"
                placeholder="Bác sĩ bổ sung"
                value={quickExtraDoctor}
                options={staffOptions}
                optionFilterProp="label"
                optionLabelProp="label"
                optionRender={renderStaffOption}
                onChange={(val) => {
                  if (!val) {
                    confirmClearQuickField("extraDoctor", "bác sĩ bổ sung", () =>
                      setQuickExtraDoctor(undefined),
                    );
                    return;
                  }
                  const prevVal = quickExtraDoctor;
                  setQuickExtraDoctor(val);
                  applyQuickField("extraDoctor", val, prevVal);
                }}
              />
            </div>
            <div>
              <div className="text-xs text-slate-600 mb-1">Người thực hiện</div>
              <Select
                allowClear
                showSearch
                className="w-full"
                placeholder="Người thực hiện"
                value={quickPerformer}
                options={staffOptions}
                optionFilterProp="label"
                optionLabelProp="label"
                optionRender={renderStaffOption}
                onChange={(val) => {
                  if (!val) {
                    confirmClearQuickField("performer", "người thực hiện", () =>
                      setQuickPerformer(undefined),
                    );
                    return;
                  }
                  const prevVal = quickPerformer;
                  setQuickPerformer(val);
                  applyQuickField("performer", val, prevVal);
                }}
              />
            </div>
            <div>
              <div className="text-xs text-slate-600 mb-1">Kỹ thuật viên</div>
              <Select
                allowClear
                showSearch
                className="w-full"
                placeholder="Kỹ thuật viên"
                value={quickTechnician}
                options={staffOptions}
                optionFilterProp="label"
                optionLabelProp="label"
                optionRender={renderStaffOption}
                onChange={(val) => {
                  if (!val) {
                    confirmClearQuickField("technician", "kỹ thuật viên", () =>
                      setQuickTechnician(undefined),
                    );
                    return;
                  }
                  const prevVal = quickTechnician;
                  setQuickTechnician(val);
                  applyQuickField("technician", val, prevVal);
                }}
              />
            </div>
          </div>

          {/* Bảng danh sách dịch vụ */}
          <div className="customer-info__table-wrap [&_thead_th]:text-center!">
            <Table<EditableServiceRow>
              size="small"
              bordered
              pagination={false}
              dataSource={rows}
              columns={columns}
              rowKey={(r) => r.key}
              scroll={{ x: "max-content" }}
            />
          </div>
        </div>
      </div>
    </Drawer>
  );
}
