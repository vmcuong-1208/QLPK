import { useEffect, useState } from "react";
import {
  CloseOutlined,
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import {
  Button,
  Col,
  Drawer,
  Form,
  Input,
  InputNumber,
  Row,
  Space,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { AppTable } from "@/components/table/AppTable";
import type {
  ProductCatalogItem,
  SampleForm,
  SampleFormItem,
} from "@/features/medications/types/medication.types";
import { ProductPickerModal } from "./ProductPickerModal";

interface SampleFormEditDrawerProps {
  open: boolean;
  sampleForm: SampleForm | null;
  onClose: () => void;
  onSave: (saved: SampleForm, isNew: boolean) => void;
}

export function SampleFormEditDrawer({
  open,
  sampleForm,
  onClose,
  onSave,
}: SampleFormEditDrawerProps) {
  const isEdit = Boolean(sampleForm);
  const [form] = Form.useForm();
  const [items, setItems] = useState<SampleFormItem[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  const resetToInitial = () => {
    form.resetFields();
    if (sampleForm) {
      form.setFieldsValue({
        name: sampleForm.name,
        code: sampleForm.code || "",
      });
      setItems(sampleForm.items.map((item) => ({ ...item })));
    } else {
      setItems([]);
    }
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      const saved: SampleForm = sampleForm
        ? {
            ...sampleForm,
            name: (values.name || "").trim(),
            code: (values.code || "").trim(),
            items,
          }
        : {
            key: `temple-${Date.now()}`,
            name: (values.name || "").trim(),
            code: (values.code || "").trim(),
            items,
          };
      onSave(saved, !sampleForm);
      message.success(
        sampleForm
          ? "Cập nhật đơn mẫu thành công!"
          : "Thêm đơn mẫu mới thành công!",
      );
      onClose();
    });
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F5") {
        e.preventDefault();
        resetToInitial();
      } else if (e.key === "F8") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, sampleForm, items]);

  const updateItemField = (
    key: string,
    field: "quantity" | "dosage" | "instruction",
    value: number | string,
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, [field]: value } : item)),
    );
  };

  const handleAddProducts = (products: ProductCatalogItem[]) => {
    setItems((prev) => {
      const next = prev.map((item) => ({ ...item }));
      let maxStt = next.reduce((max, item) => Math.max(max, item.stt), 0);

      products.forEach((p) => {
        const existingIdx = next.findIndex(
          (item) => item.productCode === p.productCode,
        );
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: next[existingIdx].quantity + 1,
          };
        } else {
          maxStt += 1;
          next.push({
            key: p.key,
            stt: maxStt,
            productCode: p.productCode,
            productName: p.productName,
            unit: p.unit,
            quantity: 1,
            dosage: "",
            instruction: p.instruction || "",
          });
        }
      });

      return next;
    });
  };

  const handleRemoveItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const columns: ColumnsType<SampleFormItem> = [
    {
      title: "Sản phẩm",
      key: "product",
      width: 280,
      render: (_: unknown, record: SampleFormItem) => (
        <div className="leading-tight">
          <div className="font-medium text-slate-800">{record.productName}</div>
          <div className="text-[11.5px] text-slate-400 mt-0.5">
            Mã: {record.productCode}
            {record.unit ? ` • ĐVT: ${record.unit}` : ""}
          </div>
        </div>
      ),
    },
    {
      title: "SL tối thiểu",
      dataIndex: "quantity",
      key: "quantity",
      width: 115,
      render: (val: number, record: SampleFormItem) => (
        <InputNumber
          min={0}
          value={val}
          className="w-full"
          style={{ width: "100%" }}
          onChange={(v) => updateItemField(record.key, "quantity", v ?? 0)}
        />
      ),
    },
    {
      title: "Liều dùng",
      dataIndex: "dosage",
      key: "dosage",
      width: 240,
      render: (val: string, record: SampleFormItem) => (
        <Input
          placeholder="Nhập liều dùng"
          value={val}
          onChange={(e) =>
            updateItemField(record.key, "dosage", e.target.value)
          }
        />
      ),
    },
    {
      title: "Hướng dẫn sử dụng",
      dataIndex: "instruction",
      key: "instruction",
      render: (val: string, record: SampleFormItem) => (
        <Input
          placeholder="Nhập hướng dẫn"
          value={val}
          onChange={(e) =>
            updateItemField(record.key, "instruction", e.target.value)
          }
        />
      ),
    },
    {
      title: "",
      key: "actions",
      width: 60,
      align: "center",
      fixed: "right",
      render: (_: unknown, record: SampleFormItem) => (
        <Tooltip title="Xóa dòng">
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleRemoveItem(record.key)}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      afterOpenChange={(isOpen) => {
        if (isOpen) {
          resetToInitial();
        } else {
          form.resetFields();
          setItems([]);
        }
      }}
      placement="right"
      size="large"
      closable={false}
      styles={{ wrapper: { width: "100vw" }, body: { padding: "16px 20px" } }}
      title={
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={onClose}
              className="text-slate-600!"
            />
            <span className="text-base font-semibold text-slate-800">
              {isEdit ? "Chỉnh sửa đơn mẫu" : "Thêm đơn mẫu mới"}
            </span>
          </div>

          <Space size={8}>
            <Button
              shape="round"
              icon={<ReloadOutlined />}
              onClick={resetToInitial}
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
      <Form form={form} layout="vertical" className="mb-4">
        <Row gutter={16}>
          <Col xs={24} md={14}>
            <Form.Item
              name="name"
              label="Tên đơn mẫu"
              rules={[{ required: true, message: "Vui lòng nhập tên đơn mẫu" }]}
              className="mb-0!"
            >
              <Input placeholder="Nhập tên đơn mẫu..." />
            </Form.Item>
          </Col>
          <Col xs={24} md={10}>
            <Form.Item
              name="code"
              label="Mã nhận diện"
              className="mb-0!"
            >
              <Input placeholder="Nhập liên kết hoặc mô tả..." />
            </Form.Item>
          </Col>
        </Row>
      </Form>

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200 mb-2.5">
        <span className="text-sm font-bold text-slate-800">
          Danh sách sản phẩm ({items.length})
        </span>
        <Button
          icon={<PlusOutlined />}
          style={{ borderColor: "#1677ff", color: "#1677ff" }}
          onClick={() => setPickerOpen(true)}
        >
          Tìm và chọn sản phẩm
        </Button>
      </div>

      <AppTable<SampleFormItem>
        className="[&_thead_th]:text-left!"
        columns={columns}
        dataSource={items}
        rowKey="key"
        locale={{
        emptyText: (
          <span className="text-[12px] text-slate-400">
            Chưa có sản phẩm nào được thêm vào đơn mẫu
          </span>
  ),
}}
      />

      <ProductPickerModal
        open={pickerOpen}
        existingProductCodes={items.map((item) => item.productCode)}
        onClose={() => setPickerOpen(false)}
        onConfirm={handleAddProducts}
      />
    </Drawer>
  );
}
