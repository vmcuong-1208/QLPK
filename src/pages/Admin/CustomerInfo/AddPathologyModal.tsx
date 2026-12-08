import {
  CloseOutlined,
  FileTextOutlined,
  ReloadOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { Button, Form, Input, Modal, message } from "antd";

interface AddPathologyModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (name: string) => void;
}

export function AddPathologyModal({
  open,
  onClose,
  onSuccess,
}: AddPathologyModalProps) {
  const [form] = Form.useForm();

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
          <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <FileTextOutlined className="text-base" />
          </span>
          <span className="text-lg font-semibold text-slate-800">
            Thêm bệnh lý
          </span>
        </div>
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      width={500}
    >
      <Form
        form={form}
        layout="vertical"
        className="mt-3"
        requiredMark={(label, { required }) => (
          <>
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </>
        )}
      >
        <Form.Item
          name="pathologyName"
          label="Tên bệnh lý"
          rules={[{ required: true, message: "Vui lòng nhập tên bệnh lý!" }]}
        >
          <Input
            size="large"
            placeholder="Nhập tên bệnh lý (Ví dụ: Cao huyết áp, Tiểu đường...)"
          />
        </Form.Item>
        <div className="flex justify-end gap-2 pt-3 mt-4 border-t border-slate-200">
          <Button
            icon={<ReloadOutlined />}
            onClick={() => form.resetFields()}
          >
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={() => {
              form.validateFields().then((values) => {
                const name = values.pathologyName.trim();
                onSuccess(name);
                form.resetFields();
                onClose();
                message.success("Đã thêm bệnh lý mới");
              });
            }}
          >
            Lưu
          </Button>
          <Button icon={<CloseOutlined />} onClick={handleClose}>
            Thoát
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
