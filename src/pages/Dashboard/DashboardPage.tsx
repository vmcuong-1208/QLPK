import { Button, Card, Flex, Tag, Typography } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";

const { Title, Text } = Typography;

export function DashboardPage() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="p-8 max-w-160 mx-auto">
      <Card title="Trang chủ (Dashboard)">
        <Flex vertical gap="middle" style={{ width: "100%" }}>
          <Title level={4} style={{ margin: 0 }}>
            Xin chào, {user?.fullName}
          </Title>
          <Text>
            Vai trò hiện tại: <Tag color="blue">{user?.role}</Tag>
          </Text>
          <Flex gap="middle">
            {user?.role === "admin" && (
              <Button type="primary" onClick={() => navigate("/admin")}>
                Vào trang Quản trị (Admin)
              </Button>
            )}
            <Button danger onClick={logout}>
              Đăng xuất
            </Button>
          </Flex>
        </Flex>
      </Card>
    </div>
  );
}
