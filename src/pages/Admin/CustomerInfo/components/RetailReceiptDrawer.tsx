import { useEffect, useState } from "react";
import {
  BankOutlined,
  CloseOutlined,
  CreditCardOutlined,
  DollarOutlined,
  PrinterOutlined,
  ReloadOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import {
  Button,
  Checkbox,
  Collapse,
  Drawer,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Table,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { clinicService } from "@/features/customers/services/clinicService";
import type { ClinicReceiverItem } from "@/features/customers/mocks/clinicStaff.mock";
import { useRecordStore } from "@/features/customers/store/recordStore";
import type {
  MedicalRecord,
  RecordServiceItem,
} from "@/features/customers/types/record.types";
import { BankCardPaymentModal } from "./BankCardPaymentModal";

interface RetailReceiptDrawerProps {
  open: boolean;
  record: MedicalRecord | null;
  onClose: () => void;
}

interface ReceiptServiceRow extends RecordServiceItem {
  selected: boolean;
  paymentMethod: "cash" | "bank";
  discountPercent: number;
  discountAmount: number;
  cashAmount: number;
  bankAmount: number;
}

export function RetailReceiptDrawer({
  open,
  record,
  onClose,
}: RetailReceiptDrawerProps) {
  const [form] = Form.useForm();
  const { updateRecord } = useRecordStore();
  const [promoCode, setPromoCode] = useState("");
  const [globalDiscountPercent, setGlobalDiscountPercent] = useState<number>(0);
  const [cashPaid, setCashPaid] = useState<number>(0);
  const [bankPaid, setBankPaid] = useState<number>(0);
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [receivers, setReceivers] = useState<ClinicReceiverItem[]>([]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    clinicService.fetchReceivers().then((data) => {
      if (active) setReceivers(data);
    });
    return () => {
      active = false;
    };
  }, [open]);
  const [rows, setRows] = useState<ReceiptServiceRow[]>([]);

  const buildInitialRows = (services: RecordServiceItem[] = []) =>
    services.map((s) => {
      const subtotal = s.price * s.quantity + s.surcharge;
      const totalBeforeDiscount = Math.round(subtotal * (1 + s.vat / 100));
      return {
        ...s,
        selected: true,
        paymentMethod: "cash" as const,
        discountPercent: 0,
        discountAmount: 0,
        total: totalBeforeDiscount,
        cashAmount: totalBeforeDiscount,
        bankAmount: 0,
      };
    });

  const syncOnOpen = () => {
    form.setFieldsValue({
      creatorStaff: record?.receiver || "Vũ Mạnh Cường",
      collectorStaff: record?.receiver || "Vũ Mạnh Cường",
      debtPartner: false,
      debtOther: false,
    });
    const initRows = buildInitialRows(record?.services || []);
    setRows(initRows);
    setGlobalDiscountPercent(0);
    const totalPayable = initRows.reduce((sum, r) => sum + r.total, 0);
    setCashPaid(totalPayable);
    setBankPaid(0);
    setPromoCode("");
  };


  const handleSaveReceipt = (printAfter = false) => {
    form.validateFields().then(() => {
      if (record) {
        updateRecord({
          ...record,
          paymentStatus: "paid",
        });
      }
      message.success(
        printAfter
          ? "Lưu & In phiếu thu thành công!"
          : "Lưu phiếu thu thành công!",
      );
      onClose();
    });
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F5") {
        e.preventDefault();
        syncOnOpen();
      } else if (e.key === "F10") {
        e.preventDefault();
        handleSaveReceipt(true);
      } else if (e.key === "F8") {
        e.preventDefault();
        handleSaveReceipt(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, record]);

  const selectedRows = rows.filter((r) => r.selected);
  const sumSubtotal = selectedRows.reduce(
    (s, r) => s + r.price * r.quantity + r.surcharge,
    0,
  );
  const sumVat = selectedRows.reduce((s, r) => {
    const sub = r.price * r.quantity + r.surcharge;
    return s + Math.round((sub * r.vat) / 100);
  }, 0);
  const sumBeforeDiscount = sumSubtotal + sumVat;
  const sumDiscount = selectedRows.reduce((s, r) => s + r.discountAmount, 0);
  const totalPayable = Math.max(0, sumBeforeDiscount - sumDiscount);
  const changeAmount = Math.max(0, cashPaid + bankPaid - totalPayable);

  const updateRowDiscount = (
    key: string,
    field: "discountPercent" | "discountAmount",
    val: number,
  ) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.key !== key) return r;
        const beforeDisc = Math.round(
          (r.price * r.quantity + r.surcharge) * (1 + r.vat / 100),
        );
        const discountPercent =
          field === "discountPercent"
            ? Math.min(100, Math.max(0, val))
            : beforeDisc > 0
              ? Math.round((val / beforeDisc) * 100)
              : 0;
        const discountAmount =
          field === "discountAmount"
            ? Math.min(beforeDisc, Math.max(0, val))
            : Math.round((beforeDisc * discountPercent) / 100);
        const finalTotal = Math.max(0, beforeDisc - discountAmount);
        return {
          ...r,
          discountPercent,
          discountAmount,
          total: finalTotal,
          cashAmount: finalTotal,
          bankAmount: 0,
        };
      }),
    );
  };

  const togglePaymentMethod = (key: string) => {
    setRows((prev) => {
      const next = prev.map((r) => {
        if (r.key !== key) return r;
        const nextMethod: "cash" | "bank" =
          r.paymentMethod === "cash" ? "bank" : "cash";
        return {
          ...r,
          paymentMethod: nextMethod,
          cashAmount: nextMethod === "cash" ? r.total : 0,
          bankAmount: nextMethod === "bank" ? r.total : 0,
        };
      });
      const selectedNext = next.filter((r) => r.selected);
      setCashPaid(selectedNext.reduce((s, r) => s + r.cashAmount, 0));
      setBankPaid(selectedNext.reduce((s, r) => s + r.bankAmount, 0));
      return next;
    });
  };

  const detailColumns: ColumnsType<ReceiptServiceRow> = [
    {
      title: (
        <Checkbox
          checked={rows.length > 0 && rows.every((r) => r.selected)}
          onChange={(e) => {
            const checked = e.target.checked;
            setRows((prev) => {
              const next = prev.map((r) => {
                const beforeDisc = Math.round(
                  (r.price * r.quantity + r.surcharge) * (1 + r.vat / 100),
                );
                const finalTotal = checked
                  ? Math.max(0, beforeDisc - r.discountAmount)
                  : 0;
                return {
                  ...r,
                  selected: checked,
                  total: finalTotal,
                  cashAmount: finalTotal,
                  bankAmount: 0,
                };
              });
              const newPayable = next
                .filter((item) => item.selected)
                .reduce((s, item) => s + item.total, 0);
              setCashPaid(newPayable);
              setBankPaid(0);
              return next;
            });
          }}
        />
      ),
      key: "selected",
      width: 44,
      align: "center",
      render: (_, r) => (
        <Checkbox
          checked={r.selected}
          onChange={(e) => {
            const checked = e.target.checked;
            setRows((prev) => {
              const next = prev.map((item) => {
                if (item.key !== r.key) return item;
                const beforeDisc = Math.round(
                  (item.price * item.quantity + item.surcharge) *
                    (1 + item.vat / 100),
                );
                const finalTotal = checked
                  ? Math.max(0, beforeDisc - item.discountAmount)
                  : 0;
                return {
                  ...item,
                  selected: checked,
                  total: finalTotal,
                  cashAmount: finalTotal,
                  bankAmount: 0,
                };
              });
              const newPayable = next
                .filter((item) => item.selected)
                .reduce((s, item) => s + item.total, 0);
              setCashPaid(newPayable);
              setBankPaid(0);
              return next;
            });
          }}
        />
      ),
    },
    {
      title: "Loại thu",
      key: "type",
      width: 72,
      align: "center",
      render: (_, r) => (
        <Tooltip
          title={
            r.paymentMethod === "bank"
              ? "Đang chọn: Ngân hàng (Click để đổi sang Tiền mặt)"
              : "Đang chọn: Tiền mặt (Click để đổi sang Ngân hàng)"
          }
        >
          <span
            onClick={() => togglePaymentMethod(r.key)}
            className="inline-flex items-center justify-center cursor-pointer"
          >
            {r.paymentMethod === "bank" ? (
              <BankOutlined style={{ color: "#1677ff", fontSize: 22 }} />
            ) : (
              <DollarOutlined style={{ color: "#059669", fontSize: 22 }} />
            )}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "Tên dịch vụ",
      dataIndex: "name",
      key: "name",
      width: 210,
    },
    {
      title: "Đơn giá",
      dataIndex: "price",
      key: "price",
      width: 95,
      align: "right",
      render: (v: number) => v.toLocaleString("en-US"),
    },
    {
      title: "Phụ thu",
      dataIndex: "surcharge",
      key: "surcharge",
      width: 90,
      align: "right",
      render: (v: number) => v.toLocaleString("en-US"),
    },
    {
      title: "SL",
      dataIndex: "quantity",
      key: "quantity",
      width: 55,
      align: "center",
    },
    {
      title: "Thành tiền",
      key: "subtotal",
      width: 100,
      align: "right",
      render: (_, r) =>
        (r.price * r.quantity + r.surcharge).toLocaleString("en-US"),
    },
    {
      title: "VAT (%)",
      dataIndex: "vat",
      key: "vat",
      width: 75,
      align: "center",
      render: (v: number) => `${v}%`,
    },
    {
      title: "Tổng chưa giảm",
      key: "beforeDiscount",
      width: 115,
      align: "right",
      render: (_, r) =>
        Math.round(
          (r.price * r.quantity + r.surcharge) * (1 + r.vat / 100),
        ).toLocaleString("en-US"),
    },
    {
      title: "Giảm %",
      dataIndex: "discountPercent",
      key: "discountPercent",
      width: 80,
      render: (v: number, r) => (
        <InputNumber
          size="small"
          min={0}
          max={100}
          disabled={globalDiscountPercent > 0 || !r.selected}
          value={v}
          suffix="%"
          className="w-full"
          onChange={(val) =>
            updateRowDiscount(r.key, "discountPercent", val ?? 0)
          }
        />
      ),
    },
    {
      title: "Giảm tiền",
      dataIndex: "discountAmount",
      key: "discountAmount",
      width: 95,
      render: (v: number, r) => (
        <InputNumber
          size="small"
          min={0}
          disabled={globalDiscountPercent > 0 || !r.selected}
          value={v}
          className="w-full"
          onChange={(val) =>
            updateRowDiscount(r.key, "discountAmount", val ?? 0)
          }
        />
      ),
    },
    {
      title: "Thực thu",
      dataIndex: "total",
      key: "total",
      width: 100,
      align: "right",
      render: (v: number, r) => (
        <span
          className={
            r.selected ? "font-semibold text-slate-800" : "text-slate-400"
          }
        >
          {(r.selected ? v : 0).toLocaleString("en-US")}
        </span>
      ),
    },
    {
      title: "Tiền mặt",
      dataIndex: "cashAmount",
      key: "cashAmount",
      width: 100,
      align: "right",
      render: (v: number, r) => (
        <span
          className={
            r.selected ? "font-medium text-emerald-600" : "text-slate-400"
          }
        >
          {(r.selected ? v : 0).toLocaleString("en-US")}
        </span>
      ),
    },
    {
      title: "Ngân hàng",
      dataIndex: "bankAmount",
      key: "bankAmount",
      width: 95,
      align: "right",
      render: (v: number, r) => (
        <span className={r.selected ? "" : "text-slate-400"}>
          {(r.selected ? v : 0).toLocaleString("en-US")}
        </span>
      ),
    },
  ];

  const staffOptions = receivers.map((r) => ({
    label: r.name,
    value: r.name,
  }));

  const handleExitWithoutSave = () => {
    if (record && record.paymentStatus !== "paid") {
      updateRecord({
        ...record,
        paymentStatus: "partial",
      });
    }
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={handleExitWithoutSave}
      afterOpenChange={(isOpen) => {
        if (isOpen) syncOnOpen();
      }}
      placement="right"
      size="large"
      styles={{ wrapper: { width: "100vw" }, body: { padding: "16px 20px" } }}
      closable={false}
      title={
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={handleExitWithoutSave}
              className="text-slate-600!"
            />
            <span className="text-base font-semibold text-slate-800">
              Phiếu thu lẻ
            </span>
          </div>

          <div className="text-base font-bold text-blue-600 uppercase truncate">
            {record?.customerName || ""} - {record?.recordCode || ""}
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
              shape="round"
              icon={<PrinterOutlined />}
              className="border-blue-500! text-blue-600!"
              onClick={() => handleSaveReceipt(true)}
            >
              F10 - Lưu & In
            </Button>
            <Button
              type="primary"
              shape="round"
              icon={<SaveOutlined />}
              onClick={() => handleSaveReceipt(false)}
            >
              F8 - Lưu
            </Button>
            <Button
              shape="round"
              danger
              icon={<CloseOutlined />}
              onClick={handleExitWithoutSave}
            >
              ESC - Thoát
            </Button>
          </Space>
        </div>
      }
    >
      <div className="flex flex-col gap-1.5">
        {/* Khối Thông tin phiếu thu */}
        <Collapse
          size="small"
          defaultActiveKey={[]}
          className="bg-white border-slate-200!"
          items={[
            {
              key: "info",
              label: (
                <span className="font-semibold text-blue-600">
                  Thông tin phiếu thu
                </span>
              ),
              children: (
                <Form form={form} layout="horizontal">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                      name="creatorStaff"
                      label="Nhân viên lập"
                      rules={[{ required: true, message: "Chọn nhân viên lập" }]}
                      className="mb-2!"
                    >
                      <Select
                        showSearch
                        suffixIcon={<ReloadOutlined className="text-slate-400" />}
                        options={staffOptions}
                      />
                    </Form.Item>
                    <Form.Item
                      name="collectorStaff"
                      label="Nhân viên thu"
                      rules={[{ required: true, message: "Chọn nhân viên thu" }]}
                      className="mb-2!"
                    >
                      <Select
                        showSearch
                        suffixIcon={<ReloadOutlined className="text-slate-400" />}
                        options={staffOptions}
                      />
                    </Form.Item>
                  </div>
                  <div className="flex items-center gap-4 pt-1">
                    <span className="text-black text-[14px]">Công nợ :</span>
                    <Form.Item name="debtPartner" valuePropName="checked" noStyle>
                      <Checkbox>Đối tác</Checkbox>
                    </Form.Item>
                    <Form.Item name="debtOther" valuePropName="checked" noStyle>
                      <Checkbox>Khác</Checkbox>
                    </Form.Item>
                  </div>
                </Form>
              ),
            },
          ]}
        />

        {/* Khối Khuyến mãi */}
        <Collapse
          size="small"
          defaultActiveKey={[]}
          className="bg-white border-slate-200!"
          items={[
            {
              key: "promo",
              label: (
                <span className="font-semibold text-blue-600">Khuyến mãi</span>
              ),
              children: (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] text-black shrink-0">
                      Mã thẻ ưu đãi :
                    </span>
                    <Input
                      placeholder="Nhập mã thẻ ưu đãi và ấn Áp dụng"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                    />
                    <Button
                      type="primary"
                      onClick={() =>
                        message.info("Không có chương trình ưu đãi hợp lệ")
                      }
                    >
                      Áp dụng
                    </Button>
                  </div>
                  <div className="customer-info__table-wrap">
                    <Table
                      size="small"
                      bordered
                      pagination={false}
                      dataSource={[]}
                      locale={{
                        emptyText: "Không có chương trình ưu đãi hợp lệ",
                      }}
                      columns={[
                        { title: "Chọn", key: "select", width: 70, align: "center" },
                        { title: "Tên Khuyến mãi", key: "name" },
                        { title: "Tổng KM", key: "total", width: 120, align: "right" },
                      ]}
                    />
                  </div>
                </div>
              ),
            },
          ]}
        />

        {/* Khối Chi tiết phiếu thu */}
        <Collapse
          size="small"
          defaultActiveKey={["detail"]}
          className="bg-white border-slate-200!"
          items={[
            {
              key: "detail",
              label: (
                <span className="font-semibold text-blue-600">
                  Chi tiết phiếu thu
                </span>
              ),
              children: (
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 shrink-0">
                        Giảm giá :
                      </span>
                      <InputNumber
                        min={0}
                        max={100}
                        value={globalDiscountPercent}
                        onChange={(v) => {
                          const pct = Math.min(100, Math.max(0, v ?? 0));
                          setGlobalDiscountPercent(pct);
                          setRows((prev) => {
                            const next = prev.map((r) => {
                              const beforeDisc = Math.round(
                                (r.price * r.quantity + r.surcharge) *
                                  (1 + r.vat / 100),
                              );
                              const discountAmount = Math.round(
                                (beforeDisc * pct) / 100,
                              );
                              const finalTotal = Math.max(
                                0,
                                beforeDisc - discountAmount,
                              );
                              return {
                                ...r,
                                discountPercent: pct,
                                discountAmount,
                                total: finalTotal,
                                cashAmount: finalTotal,
                                bankAmount: 0,
                              };
                            });
                            const newPayable = next
                              .filter((r) => r.selected)
                              .reduce((s, r) => s + r.total, 0);
                            setCashPaid(newPayable);
                            setBankPaid(0);
                            return next;
                          });
                        }}
                        suffix={
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-blue-500"
                          >
                            <line x1="19" x2="5" y1="5" y2="19" />
                            <circle cx="6.5" cy="6.5" r="2.5" />
                            <circle cx="17.5" cy="17.5" r="2.5" />
                          </svg>
                        }
                        className="flex-1! w-full!"
                        style={{ width: "100%" }}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 shrink-0">
                        Phải thu :
                      </span>
                      <Input
                        disabled
                        value={totalPayable.toLocaleString("en-US")}
                        className="text-right bg-slate-100! text-slate-700!"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 shrink-0">
                        Tiền mặt :
                      </span>
                      <InputNumber
                        min={0}
                        value={cashPaid}
                        onChange={(v) => setCashPaid(v ?? 0)}
                        className="flex-1! w-full! text-right"
                        style={{ width: "100%" }}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 shrink-0">
                        Ngân hàng :
                      </span>
                      <InputNumber
                        min={0}
                        value={bankPaid}
                        onChange={(v) => setBankPaid(v ?? 0)}
                        className="flex-1! w-full! text-right"
                        style={{ width: "100%" }}
                      />
                      <Button
                        icon={<CreditCardOutlined />}
                        onClick={() => setBankModalOpen(true)}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 shrink-0">
                        Tiền trả lại :
                      </span>
                      <Input
                        readOnly
                        value={changeAmount.toLocaleString("en-US")}
                        className="text-right bg-slate-100!"
                      />
                    </div>
                  </div>

                  <div className="customer-info__table-wrap">
                    <Table<ReceiptServiceRow>
                      size="small"
                      bordered
                      pagination={false}
                      dataSource={rows}
                      columns={detailColumns}
                      scroll={{ x: "max-content" }}
                      summary={() => (
                        <Table.Summary.Row className="bg-slate-50 font-semibold">
                          <Table.Summary.Cell index={0} colSpan={6} align="center">
                            Tổng cộng
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={6} align="right">
                            {sumSubtotal.toLocaleString("en-US")}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={7} align="right">
                            {sumVat.toLocaleString("en-US")}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={8} align="right">
                            <span className="text-blue-600">
                              {sumBeforeDiscount.toLocaleString("en-US")}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={9} />
                          <Table.Summary.Cell index={10} align="right">
                            {sumDiscount.toLocaleString("en-US")}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={11} align="right">
                            <span className="text-blue-600">
                              {totalPayable.toLocaleString("en-US")}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={12} align="right">
                            <span className="text-emerald-600">
                              {cashPaid.toLocaleString("en-US")}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={13} align="right">
                            {bankPaid.toLocaleString("en-US")}
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      )}
                    />
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>
      <BankCardPaymentModal
        open={bankModalOpen}
        defaultAmount={Math.max(0, totalPayable - cashPaid)}
        onClose={() => setBankModalOpen(false)}
        onSave={(convertedAmount) => {
          setBankPaid(convertedAmount);
          const remainingCash = Math.max(0, totalPayable - convertedAmount);
          setCashPaid(remainingCash);

          let remainingBank = convertedAmount;
          setRows((prev) =>
            prev.map((r) => {
              if (!r.selected) return r;
              const bankForRow = Math.min(r.total, remainingBank);
              remainingBank = Math.max(0, remainingBank - bankForRow);
              const cashForRow = Math.max(0, r.total - bankForRow);
              return {
                ...r,
                paymentMethod: bankForRow > 0 ? "bank" : "cash",
                bankAmount: bankForRow,
                cashAmount: cashForRow,
              };
            }),
          );
        }}
      />
    </Drawer>
  );
}
