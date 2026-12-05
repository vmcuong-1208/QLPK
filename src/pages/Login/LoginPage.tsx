import { useState } from "react";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Form, Input, Typography, message } from "antd";
import { useAuthStore } from "@/features/auth/store/authStore";
import "./LoginPage.scss";

const { Title } = Typography;

interface LoginFormValues {
  username: string;
  password: string;
}

export function LoginPage() {
  const login = useAuthStore((state) => state.login);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFinish = async (values: LoginFormValues) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const success = await login(values.username, values.password);
      if (success) {
        message.success("Đăng nhập thành công!");
      } else {
        setErrorMsg("Tên đăng nhập hoặc mật khẩu không đúng.");
      }
    } catch {
      setErrorMsg("Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Card className="login-page__card" bordered={false}>
        <div className="login-page__header">
          <Title level={3} className="login-page__title">
            Đăng nhập hệ thống
          </Title>
        </div>

        {errorMsg && (
          <Alert
            className="login-page__alert"
            type="error"
            message={errorMsg}
            showIcon
            closable
            onClose={() => setErrorMsg(null)}
          />
        )}

        <Form<LoginFormValues>
          name="login-form"
          layout="vertical"
          size="large"
          onFinish={handleFinish}
          autoComplete="off"
        >
          <Form.Item
            name="username"
            label="Tên đăng nhập"
            rules={[
              { required: true, message: "Vui lòng nhập tên đăng nhập!" },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Nhập username " />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Nhập mật khẩu"
            />
          </Form.Item>

          <Form.Item className="login-page__submit">
            <Button type="primary" htmlType="submit" block loading={loading}>
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
