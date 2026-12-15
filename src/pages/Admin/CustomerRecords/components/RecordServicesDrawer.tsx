import { useState } from "react";
import {
  CloseOutlined,
  DeleteOutlined,
  DollarOutlined,
  EditOutlined,
  ExclamationCircleFilled,
} from "@ant-design/icons";
import { Button, Drawer, Modal, Table, Tag, Tooltip } from "antd";
import type { ColumnsType } from "antd/es/table";
import { AppTable } from "@/components/table/AppTable";
import { ColumnConfigPopover } from "@/components/table/ColumnConfigPopover";
import { getColumnConfigOptions } from "@/components/table/columnConfig.utils";
import { useRecordStore } from "@/features/customers/store/recordStore";
import type {
  MedicalRecord,
  RecordServiceItem,
} from "@/features/customers/types/record.types";
import { EditServicesDrawer } from "./EditServicesDrawer";

interface RecordServicesDrawerProps {
  open: boolean;
  record: MedicalRecord | null;
  onClose: () => void;
}

interface DrawerServiceRow extends RecordServiceItem {
  isDeleted: boolean;
}

export function RecordServicesDrawer({
  open,
  record,
  onClose,
}: RecordServicesDrawerProps) {
  const { updateRecord } = useRecordStore();
  const [visibleCols, setVisibleCols] = useState<string[] | null>(null);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);

  const activeServices = record?.services || [];
  const deletedServices = record?.deletedServices || [];
  const activeCount = activeServices.length;
  const isPaid = record?.paymentStatus === "paid";

  const dataSource: DrawerServiceRow[] = [
    ...activeServices.map((s) => ({ ...s, isDeleted: false })),
    ...deletedServices.map((s) => ({ ...s, isDeleted: true })),
  ];

  const handleDeleteService = (item: DrawerServiceRow) => {
    if (!record || item.isDeleted) return;
    const nextServices = activeServices.filter((s) => s.key !== item.key);
    const nextDeleted = [
      ...deletedServices,
      {
        key: item.key,
        code: item.code,
        name: item.name,
        groupName: item.groupName,
        technician: item.technician,
        price: item.price,
        surcharge: item.surcharge,
        vat: item.vat,
        quantity: item.quantity,
        total: item.total,
      },
    ];
    updateRecord({
      ...record,
      services: nextServices,
      deletedServices: nextDeleted,
      serviceCount: nextServices.length,
    });
  };

  const baseColumns: ColumnsType<DrawerServiceRow> = [
      {
        title: "Thu tiền",
        key: "paid",
        width: 80,
        align: "center" as const,
        render: (_: unknown, r: DrawerServiceRow) =>
        !r.isDeleted && isPaid ? (
          <DollarOutlined style={{ color: "#059669", fontSize: 20 }} />
        ) : null,
    },
    {
      title: "Tên DV",
      dataIndex: "name",
      key: "name",
      width: 220,
      render: (name: string, r: DrawerServiceRow) => (
        <span
          className={
            r.isDeleted ? "text-red-500 font-medium" : "text-slate-800 font-semibold"
          }
        >
          {name}
        </span>
      ),
    },
    {
      title: "Nhóm DV",
      dataIndex: "groupName",
      key: "groupName",
      width: 140,
      render: (val?: string) => (
        <span className="text-slate-500">{val || ""}</span>
      ),
    },
    {
      title: "Người thực hiện",
      dataIndex: "technician",
      key: "technician",
      width: 140,
      render: (val?: string) => val || "",
    },
    {
      title: "Điều dưỡng",
      key: "nurse",
      width: 130,
      render: () => "",
    },
    {
      title: "Người gửi",
      key: "sender",
      width: 130,
      render: () => record?.sender || "",
    },
  ];

  const colConfigOptions = getColumnConfigOptions(baseColumns);
  const activeCols = visibleCols ?? colConfigOptions.map((c) => c.key);

  const columns: ColumnsType<DrawerServiceRow> = [
    ...baseColumns.filter((col) => activeCols.includes(String(col.key))),
    {
      title: (
        <span className="flex items-center justify-center gap-1">
          Thao tác
          <ColumnConfigPopover
            options={colConfigOptions}
            value={activeCols}
            onChange={setVisibleCols}
          />
        </span>
      ),
      key: "actions",
      width: 100,
      align: "center" as const,
      fixed: "right" as const,
      render: (_: unknown, r: DrawerServiceRow) => (
        <div className="flex items-center justify-center gap-1.5">
          <Tooltip title={r.isDeleted ? "Đã xóa" : "Sửa"}>
            <Button
              size="small"
              shape="circle"
              disabled={r.isDeleted}
              icon={<EditOutlined />}
              onClick={() => setEditDrawerOpen(true)}
              className={
                r.isDeleted
                  ? ""
                  : "border-blue-500! text-blue-600! hover:bg-blue-50!"
              }
            />
          </Tooltip>
          <Tooltip
            title={
              r.isDeleted
                ? "Đã xóa"
                : isPaid
                  ? "Không thể xóa dịch vụ khi có người thực hiện"
                  : "Xóa dịch vụ"
            }
          >
            <Button
              size="small"
              shape="circle"
              danger
              disabled={r.isDeleted || isPaid}
              icon={<DeleteOutlined />}
              onClick={() =>
                Modal.confirm({
                  centered: true,
                  icon: <ExclamationCircleFilled className="text-amber-500!" />,
                  title: isPaid ? "Dịch vụ đã thu tiền" : "Xác nhận xóa dịch vụ",
                  content: (
                    <span>
                      Hành động này{" "}
                      <span className="text-red-500 font-semibold">
                        không thể hoàn tác
                      </span>{" "}
                      Bạn có chắc chắn muốn tiếp tục?
                    </span>
                  ),
                  okText: "Đồng ý",
                  cancelText: "Hủy bỏ",
                  okButtonProps: { danger: true, type: "primary" },
                  onOk: () => handleDeleteService(r),
                })
              }
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="right"
      width={920}
      closable={false}
      styles={{ body: { padding: "16px 20px" } }}
      title={
        <div className="flex items-stretch rounded-lg border border-blue-100 bg-[#f8fcff] overflow-hidden shadow-sm">
          <div className="w-1.5 bg-[#1677ff] shrink-0" />
          <div className="flex-1 flex items-start justify-between gap-4 px-3 py-2">
            <div className="flex flex-col gap-1">
              <div className="text-sm font-bold text-slate-800 uppercase leading-tight">
                {record?.customerName || ""}
              </div>
              <div className="flex items-center gap-2">
                <Tag
                  color="blue"
                  className="rounded-full! px-2! m-0! text-[11px] leading-4"
                >
                  {record?.recordCode || ""}
                </Tag>
                <span className="inline-flex items-center rounded-full bg-[#1677ff] text-white px-2 py-0.5 text-[11px] leading-4 font-medium">
                  {activeCount} dịch vụ
                </span>
              </div>
            </div>
            <Button
              size="small"
              danger
              icon={<CloseOutlined />}
              onClick={onClose}
            />
          </div>
        </div>
      }
    >
      <AppTable<DrawerServiceRow>
        className="[&_thead_th]:text-center!"
        dataSource={dataSource}
        columns={columns}
        rowKey={(r) => `${r.isDeleted ? "del" : "act"}-${r.key}`}
        summary={() => (
          <Table.Summary.Row className="bg-slate-50 font-semibold">
            <Table.Summary.Cell index={0} colSpan={columns.length}>
              Tổng cộng
            </Table.Summary.Cell>
          </Table.Summary.Row>
        )}
      />

      <EditServicesDrawer
        open={editDrawerOpen}
        record={record}
        onClose={() => setEditDrawerOpen(false)}
      />
    </Drawer>
  );
}
