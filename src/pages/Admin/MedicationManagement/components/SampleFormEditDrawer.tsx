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
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { AppTable } from "@/components/table/AppTable";
import type {
  ProductDto,
  SampleFormDto,
  SampleFormItemDto,
} from "@/features/medications/types/medication.types";
import { ProductPickerModal } from "./ProductPickerModal";

interface SampleFormEditDrawerProps {
  open: boolean;
  saving?: boolean;
  sampleForm: SampleFormDto | null;
  onClose: () => void;
  onSave: (saved: SampleFormDto, isNew: boolean) => void;
}

export function SampleFormEditDrawer({
  open,
  saving = false,
  sampleForm,
  onClose,
  onSave,
}: SampleFormEditDrawerProps) {
  const isEdit = Boolean(sampleForm);
  const [form] = Form.useForm();
  const [items, setItems] = useState<SampleFormItemDto[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  const resetToInitial = () => {
    form.resetFields();
    if (sampleForm) {
      form.setFieldsValue({
        name: sampleForm.dss_name,
        code: sampleForm.dss_lnk || "",
      });
      setItems((sampleForm.list_item || []).map((item) => ({ ...item })));
    } else {
      setItems([]);
    }
  };

  const handleSave = () => {
    if (saving) return;
    form.validateFields().then((values) => {
      const saved: SampleFormDto = sampleForm
        ? {
            ...sampleForm,
            dss_name: (values.name || "").trim(),
            dss_lnk: (values.code || "").trim(),
            list_item: items,
          }
        : {
            dss_id: "",
            dss_name: (values.name || "").trim(),
            dss_lnk: (values.code || "").trim(),
            list_item: items,
          };
      onSave(saved, !sampleForm);
    });
  };

  useEffect(() => {
    if (open) {
      resetToInitial();
    } else {
      form.resetFields();
      setItems([]);
    }
  }, [open, sampleForm]);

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
    productId: string,
    field: "qty_min" | "dosage" | "guide",
    value: number | string,
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, [field]: value } : item,
      ),
    );
  };

  const handleAddProducts = (products: ProductDto[]) => {
    setItems((prev) => {
      const next = prev.map((item) => ({ ...item }));
      let maxOrd = next.reduce((max, item) => Math.max(max, item.num_ord), 0);

      products.forEach((p) => {
        const existingIdx = next.findIndex(
          (item) => item.product_id === p.product_id,
        );
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            qty_min: next[existingIdx].qty_min + 1,
          };
        } else {
          maxOrd += 1;
          next.push({
            product_id: p.product_id,
            product_code: p.product_code,
            name_vn: p.name_vn,
            num_ord: maxOrd,
            qty_min: 1,
            dosage: "",
            guide: "",
          });
        }
      });

      return next;
    });
  };

  const handleRemoveItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
  };

  const columns: ColumnsType<SampleFormItemDto> = [
    {
      title: "Sản phẩm",
      key: "product",
      width: 280,
      render: (_: unknown, record: SampleFormItemDto) => (
        <div className="leading-tight">
          <div className="font-medium text-slate-800">{record.name_vn}</div>
          <div className="text-[11.5px] text-slate-400 mt-0.5">
            Mã: {record.product_code || record.product_id}
          </div>
        </div>
      ),
    },
    {
      title: "SL tối thiểu",
      dataIndex: "qty_min",
      key: "qty_min",
      width: 115,
      render: (val: number, record: SampleFormItemDto) => (
        <InputNumber
          min={0}
          value={val}
          className="w-full"
          style={{ width: "100%" }}
          onChange={(v) =>
            updateItemField(record.product_id, "qty_min", v ?? 0)
          }
        />
      ),
    },
    {
      title: "Liều dùng",
      dataIndex: "dosage",
      key: "dosage",
      width: 240,
      render: (val: string | undefined, record: SampleFormItemDto) => (
        <Input
          placeholder="Nhập liều dùng"
          value={val || ""}
          onChange={(e) =>
            updateItemField(record.product_id, "dosage", e.target.value)
          }
        />
      ),
    },
    {
      title: "Hướng dẫn sử dụng",
      dataIndex: "guide",
      key: "guide",
      render: (val: string | undefined, record: SampleFormItemDto) => (
        <Input
          placeholder="Nhập hướng dẫn"
          value={val || ""}
          onChange={(e) =>
            updateItemField(record.product_id, "guide", e.target.value)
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
      render: (_: unknown, record: SampleFormItemDto) => (
        <Tooltip title="Xóa dòng">
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleRemoveItem(record.product_id)}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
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
              loading={saving}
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

      <AppTable<SampleFormItemDto>
        className="[&_thead_th]:text-left!"
        columns={columns}
        dataSource={items}
        rowKey="product_id"
        scroll={{ y: "calc(100vh - 280px)", x: "max-content" }}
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
        existingProductIds={items.map((item) => item.product_id)}
        onClose={() => setPickerOpen(false)}
        onConfirm={handleAddProducts}
      />
    </Drawer>
  );
}
