import { useState } from "react";
import dayjs from "dayjs";
import {
  CalendarOutlined,
  CloseOutlined,
  EditOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  SaveOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Button, DatePicker, Form, Input, Modal, Select } from "antd";
import { useCustomerStore } from "@/features/customers/store/customerStore";
import { useRecordStore } from "@/features/customers/store/recordStore";
import { customerService } from "@/features/customers/services/customerService";
import type { MedicalRecord } from "@/features/customers/types/record.types";

interface CustomerQuickModalProps {
  open: boolean;
  record: MedicalRecord | null;
  onClose: () => void;
  onOpenFullForm?: (record: MedicalRecord) => void;
}

export function CustomerQuickModal({
  open,
  record,
  onClose,
  onOpenFullForm,
}: CustomerQuickModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const { customers, updateCustomer } = useCustomerStore();
  const { records, updateRecord } = useRecordStore();

  const customer = customers.find(
    (c) =>
      (record?.patientCode && c.patientCode === record.patientCode) ||
      (record?.customerName && c.fullName === record.customerName),
  );

  const displayName = customer?.fullName || record?.customerName || "";
  const displayCode = customer?.patientCode || record?.patientCode || "";

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "KH";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (
      (parts[parts.length - 2]?.[0] || "") + (parts[parts.length - 1]?.[0] || "")
    ).toUpperCase();
  };

  const handleClose = () => {
    setIsEditing(false);
    onClose();
  };

  const handleStartEdit = () => {
    form.setFieldsValue({
      fullName: displayName,
      gender: customer?.gender || "Nam",
      dob: customer?.dob ? dayjs(customer.dob, "DD/MM/YYYY") : undefined,
      phone: customer?.phone || "",
      nationality: "Việt Nam",
      address: customer?.address || "",
      ward: undefined,
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      setSaving(true);
      const dobStr = values.dob ? values.dob.format("DD/MM/YYYY") : "";
      const newName = (values.fullName || "").trim();

      if (customer) {
        updateCustomer({
          ...customer,
          fullName: newName,
          gender: values.gender,
          dob: dobStr,
          phone: values.phone || "",
          address: values.address || "",
        });
      }

      if (record) {
        records
          .filter(
            (r) =>
              (displayCode && r.patientCode === displayCode) ||
              r.customerName === record.customerName,
          )
          .forEach((r) => {
            if (r.customerName !== newName) {
              updateRecord({ ...r, customerName: newName });
            }
          });
      }

      setTimeout(() => {
        setSaving(false);
        handleClose();
      }, 300);
    });
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      closable={false}
      centered
      width={450}
      className="[&_.ant-modal-container]:!p-0 [&_.ant-modal-container]:!rounded-3xl [&_.ant-modal-container]:overflow-hidden [&_.ant-modal-content]:!p-0 [&_.ant-modal-content]:!rounded-3xl [&_.ant-modal-content]:overflow-hidden"
      styles={{
        body: { padding: 0 },
      }}
    >
      <div className="bg-blue-50/10">
        {/* Header banner xanh dương */}
        <div className="bg-[#426df5] h-28 p-4 flex justify-between items-start relative">
          {isEditing ? (
            <span className="text-white font-semibold text-sm">
              Chỉnh sửa thông tin
            </span>
          ) : (
            <button
              type="button"
              onClick={handleStartEdit}
              className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-md transition-all cursor-pointer border border-white/30"
            >
              <EditOutlined className="text-xs" />
              <span>Sửa thông tin</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <CloseOutlined className="text-xs" />
          </button>

          {/* Avatar tròn nổi bật ở mép dưới banner */}
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
            <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-[#5c8bf7] text-white flex items-center justify-center font-bold text-2xl">
              {getInitials(displayName)}
            </div>
          </div>
        </div>

        {/* Thân Modal */}
        <div
          key={isEditing ? "edit" : "view"}
          className="pt-14 pb-6 px-6 animate-quick-fade-zoom"
        >
          {!isEditing ? (
            <div className="flex flex-col gap-3.5">
              {/* Khung tên & mã BN */}
              <div className="border border-blue-200 rounded-xl py-1.5 px-4 text-center bg-blue-50/20">
                <div className="font-bold text-slate-800 text-base uppercase leading-tight">
                  {displayName}
                </div>
                <div className="text-xs text-slate-500 leading-tight mt-0.5">
                  {displayCode}
                </div>
              </div>

              {/* Giới tính & Ngày sinh */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 mt-1">
                  <UserOutlined className="text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-medium text-slate-400 uppercase mb-1">
                    GIỚI TÍNH • NGÀY SINH
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="border border-blue-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 bg-white">
                      {customer?.gender || "Chưa cập nhật"}
                    </div>
                    <div className="border border-blue-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 bg-white">
                      {customer?.dob || "Chưa cập nhật"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Số điện thoại */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 mt-1">
                  <PhoneOutlined className="text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-medium text-slate-400 uppercase mb-1">
                    SỐ ĐIỆN THOẠI
                  </div>
                  <div className="border border-blue-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 bg-white">
                    {customer?.phone || "Chưa cập nhật"}
                  </div>
                </div>
              </div>

              {/* Địa chỉ */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 mt-1">
                  <EnvironmentOutlined className="text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-medium text-slate-400 uppercase mb-1">
                    ĐỊA CHỈ
                  </div>
                  <div className="border border-blue-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 bg-white">
                    {customer?.address || "Chưa cập nhật"}
                  </div>
                </div>
              </div>

              {/* Ngày khám đầu tiên */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 mt-1">
                  <CalendarOutlined className="text-sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-medium text-slate-400 uppercase mb-1">
                    NGÀY KHÁM ĐẦU TIÊN
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    {record?.registeredDate || "Chưa cập nhật"}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Form form={form} layout="vertical" size="middle">
              <div className="grid grid-cols-2 gap-x-3">
                <Form.Item
                  name="fullName"
                  label={<span className="text-[11px] font-semibold text-slate-600">HỌ VÀ TÊN</span>}
                  rules={[{ required: true, message: "Nhập họ tên" }]}
                  className="mb-2.5!"
                >
                  <Input prefix={<UserOutlined className="text-slate-400" />} />
                </Form.Item>

                <Form.Item
                  name="gender"
                  label={<span className="text-[11px] font-semibold text-slate-600">GIỚI TÍNH</span>}
                  rules={[{ required: true, message: "Chọn giới tính" }]}
                  className="mb-2.5!"
                >
                  <Select
                    options={[
                      { label: "Nam", value: "Nam" },
                      { label: "Nữ", value: "Nữ" },
                      { label: "Khác", value: "Khác" },
                    ]}
                  />
                </Form.Item>

                <Form.Item
                  name="dob"
                  label={<span className="text-[11px] font-semibold text-slate-600">NGÀY SINH</span>}
                  rules={[{ required: true, message: "Chọn ngày sinh" }]}
                  className="mb-2.5!"
                >
                  <DatePicker className="w-full" format="DD/MM/YYYY" />
                </Form.Item>

                <Form.Item
                  name="phone"
                  label={<span className="text-[11px] font-semibold text-slate-600">SỐ ĐIỆN THOẠI</span>}
                  className="mb-2.5!"
                >
                  <Input prefix={<PhoneOutlined className="text-slate-400" />} />
                </Form.Item>
              </div>

              <Form.Item
                name="nationality"
                label={<span className="text-[11px] font-semibold text-slate-600">Quốc tịch</span>}
                rules={[{ required: true, message: "Chọn quốc tịch" }]}
                className="mb-2.5!"
              >
                <Select
                  showSearch
                  options={customerService.getNationalityOptions()}
                />
              </Form.Item>

              <Form.Item
                name="address"
                label={<span className="text-[11px] font-semibold text-slate-600">Địa chỉ nhà</span>}
                className="mb-2.5!"
              >
                <Input placeholder="Nhập địa chỉ nhà" />
              </Form.Item>

              <Form.Item
                name="ward"
                label={<span className="text-[11px] font-semibold text-slate-600">Phường, xã</span>}
                className="mb-4!"
              >
                <Select
                  allowClear
                  showSearch
                  placeholder="Ví dụ: gõ 'Phường 1' để chọn"
                  options={[
                    { label: "Phường 1", value: "Phường 1" },
                    { label: "Phường 2", value: "Phường 2" },
                    { label: "Phường 3", value: "Phường 3" },
                  ]}
                />
              </Form.Item>

              <div className="flex items-center justify-center gap-2 pt-1">
                {record && onOpenFullForm && (
                  <Button
                    shape="round"
                    className="border-blue-500! text-blue-600!"
                    onClick={() => {
                      handleClose();
                      onOpenFullForm(record);
                    }}
                  >
                    Xem HS đầy đủ
                  </Button>
                )}
                <Button
                  type="primary"
                  shape="round"
                  icon={<SaveOutlined />}
                  loading={saving}
                  onClick={handleSave}
                >
                  Lưu thay đổi
                </Button>
                <Button
                  shape="round"
                  danger
                  icon={<CloseOutlined />}
                  onClick={() => setIsEditing(false)}
                >
                  Hủy
                </Button>
              </div>
            </Form>
          )}
        </div>
      </div>
    </Modal>
  );
}
