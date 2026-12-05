import { ConfigProvider } from "antd";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { AppRouter } from "@/routes/AppRouter";

dayjs.locale("vi");

function App() {
  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          fontFamily: "'Roboto', sans-serif",
        },
      }}
    >
      <AppRouter />
    </ConfigProvider>
  );
}

export default App;
