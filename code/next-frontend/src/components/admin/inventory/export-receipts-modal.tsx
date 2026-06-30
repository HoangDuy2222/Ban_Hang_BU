import React, { useState } from 'react';
import { Modal, DatePicker, Radio, Button, App } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import dayjs, { Dayjs } from 'dayjs';
import { inventoryService } from '@/services/inventory-service';
import { APP_TEXT } from '@/constants/text';

const { RangePicker } = DatePicker;

interface ExportReceiptsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ReportType = 'IMPORT' | 'EXPORT';

export default function ExportReceiptsModal({ isOpen, onClose }: ExportReceiptsModalProps) {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState<ReportType>('IMPORT');
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);

  const handleExport = async () => {
    if (!startDate || !endDate) {
      message.error(APP_TEXT.ADMIN_INVENTORY.EXCEL_EXPORT_MODAL.ERR_SELECT_DATE);
      return;
    }
    if (startDate.isAfter(endDate)) {
      message.error(APP_TEXT.ADMIN_INVENTORY.EXCEL_EXPORT_MODAL.ERR_DATE_ORDER);
      return;
    }

    setLoading(true);
    try {
      const startIso = startDate.startOf('day').format('YYYY-MM-DDTHH:mm:ss');
      const endIso = endDate.endOf('day').format('YYYY-MM-DDTHH:mm:ss');
      const startStr = startDate.format('DDMMYYYY');
      const endStr = endDate.format('DDMMYYYY');

      const wb = XLSX.utils.book_new();
      const modalText = APP_TEXT.ADMIN_INVENTORY.EXCEL_EXPORT_MODAL;

      if (reportType === 'IMPORT') {
        const data = await inventoryService.getReceiptsReport(startIso, endIso);
        if (!data || data.length === 0) {
          message.warning(modalText.ERR_NO_DATA_IMPORT);
          setLoading(false);
          return;
        }

        // Sheet 1: Tổng quan phiếu nhập
        const summaryRows = data.map((r: any) => ({
          [modalText.COL_RECEIPT_CODE]: `PNK-${String(r.idReceipt).padStart(5, '0')}`,
          [modalText.COL_TIME]: dayjs(r.createDate).format('HH:mm DD/MM/YYYY'),
          [modalText.COL_IMPORTER]: r.importerName || 'Unknown',
          [modalText.COL_TOTAL_VALUE]: r.totalValue,
          [modalText.COL_NOTE]: r.note || ''
        }));

        const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
        XLSX.utils.book_append_sheet(wb, wsSummary, modalText.SHEET_SUMMARY_IMPORT);

        // Sheet 2: Chi tiết các mặt hàng
        const detailRows: any[] = [];
        data.forEach((r: any) => {
          if (r.items && r.items.length > 0) {
            r.items.forEach((item: any) => {
              detailRows.push({
                [modalText.COL_RECEIPT_CODE]: `PNK-${String(r.idReceipt).padStart(5, '0')}`,
                [modalText.COL_TIME]: dayjs(r.createDate).format('HH:mm DD/MM/YYYY'),
                [modalText.COL_SKU]: item.sku || 'N/A',
                [modalText.COL_PRODUCT_NAME]: item.productName || 'Unknown',
                [modalText.COL_QUANTITY]: item.quantity,
                [modalText.COL_IMPORT_PRICE]: item.price,
                [modalText.COL_LINE_TOTAL]: item.totalValue,
                [modalText.COL_PRODUCT_NOTE]: item.note || ''
              });
            });
          }
        });

        if (detailRows.length > 0) {
          const wsDetail = XLSX.utils.json_to_sheet(detailRows);
          XLSX.utils.book_append_sheet(wb, wsDetail, modalText.SHEET_DETAIL_IMPORT);
        }

        XLSX.writeFile(wb, `bao_cao_nhap_kho_${startStr}_${endStr}.xlsx`);
        message.success(modalText.SUCCESS_IMPORT);

      } else {
        const data = await inventoryService.getExportsReport(startIso, endIso);
        if (!data || data.length === 0) {
          message.warning(modalText.ERR_NO_DATA_EXPORT);
          setLoading(false);
          return;
        }

        const orderData = data.filter((r: any) => r.transactionType === 'ORDER');
        const adjData = data.filter((r: any) => r.transactionType === 'RECEIPT');

        // ===== Sheet 1: Tổng quan đơn hàng (1 dòng / đơn) =====
        // Group by orderCode to get one summary row per order
        const orderMap = new Map<string, any>();
        orderData.forEach((r: any) => {
          if (!orderMap.has(r.orderCode)) {
            orderMap.set(r.orderCode, r);
          }
        });
        const orderSummaryRows = Array.from(orderMap.values()).map((r: any) => ({
          [modalText.COL_ORDER_CODE]: r.orderCode || 'N/A',
          [modalText.COL_ORDER_TIME]: dayjs(r.transactionDate).format('HH:mm DD/MM/YYYY'),
          [modalText.COL_STATUS]: r.orderStatusLabel || 'N/A',
          [modalText.COL_CUSTOMER_ACCOUNT]: r.customerName || 'N/A',
          [modalText.COL_RECEIVER]: r.deliveryName || 'N/A',
          [modalText.COL_PHONE]: r.deliveryPhone || 'N/A',
          [modalText.COL_EMAIL]: r.deliveryEmail || 'N/A',
          [modalText.COL_DELIVERY_ADDRESS]: r.deliveryAddress || 'N/A',
          [modalText.COL_SUBTOTAL]: r.subtotal,
          [modalText.COL_DISCOUNT]: r.discountPrice || 0,
          [modalText.COL_TOTAL_PRICE]: r.totalValue,
          [modalText.COL_ORDER_NOTE]: r.orderNote || '',
        }));

        // ===== Sheet 2: Chi tiết sản phẩm từng đơn =====
        const orderDetailRows = orderData.map((r: any) => ({
          [modalText.COL_ORDER_CODE]: r.orderCode || 'N/A',
          [modalText.COL_TIME]: dayjs(r.transactionDate).format('HH:mm DD/MM/YYYY'),
          [modalText.COL_ORDER_STATUS]: r.orderStatusLabel || 'N/A',
          [modalText.COL_SKU]: r.sku || 'N/A',
          [modalText.COL_PRODUCT_NAME]: r.productName || 'Unknown',
          [modalText.COL_QUANTITY]: r.quantity,
          [modalText.COL_UNIT_PRICE]: r.unitPrice,
          [modalText.COL_LINE_TOTAL]: r.unitPrice && r.quantity ? r.unitPrice * r.quantity : 0,
        }));

        // ===== Sheet 3: Xuất điều chỉnh kho (ADJ) =====
        const adjRows = adjData.map((r: any) => ({
          [modalText.COL_TIME]: dayjs(r.transactionDate).format('HH:mm DD/MM/YYYY'),
          [modalText.COL_RECEIPT_CODE]: r.orderCode || 'N/A',
          [modalText.COL_OPERATOR]: r.importerName || 'N/A',
          [modalText.COL_SKU]: r.sku || 'N/A',
          [modalText.COL_PRODUCT_NAME]: r.productName || 'Unknown',
          [modalText.COL_QUANTITY]: r.quantity,
          [modalText.COL_UNIT_PRICE]: r.unitPrice,
          [modalText.COL_LINE_TOTAL]: r.totalValue,
          [modalText.COL_NOTE]: r.note || '',
        }));

        if (orderSummaryRows.length > 0) {
          XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(orderSummaryRows), modalText.SHEET_SUMMARY_ORDER);
        }
        if (orderDetailRows.length > 0) {
          XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(orderDetailRows), modalText.SHEET_DETAIL_PRODUCT);
        }
        if (adjRows.length > 0) {
          XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(adjRows), modalText.SHEET_ADJ_EXPORT);
        }
        if (orderSummaryRows.length === 0 && adjRows.length === 0) {
          message.warning(modalText.ERR_NO_DATA_EXPORT);
          setLoading(false);
          return;
        }

        XLSX.writeFile(wb, `bao_cao_xuat_kho_${startStr}_${endStr}.xlsx`);
        message.success(modalText.SUCCESS_EXPORT);
      }

      onClose();
    } catch (error) {
      console.error('Export report error:', error);
      message.error(APP_TEXT.ADMIN_INVENTORY.EXCEL_EXPORT_MODAL.ERR_EXPORT_FAILED);
    } finally {
      setLoading(false);
    }
  };

  const modalText = APP_TEXT.ADMIN_INVENTORY.EXCEL_EXPORT_MODAL;

  return (
    <Modal
      title={<div className="text-xl font-bold pb-2 border-b mb-4">{modalText.TITLE}</div>}
      open={isOpen}
      onCancel={onClose}
      style={{ top: 50 }}
      footer={[
        <Button key="cancel" onClick={onClose} disabled={loading}>
          {modalText.BTN_CANCEL}
        </Button>,
        <Button
          key="export"
          type="primary"
          icon={<DownloadOutlined />}
          loading={loading}
          onClick={handleExport}
        >
          {modalText.BTN_EXPORT}
        </Button>
      ]}
    >
      <div className="space-y-6 py-2">
        <div>
          <label className="block text-sm font-medium mb-2 text-on-surface-variant">{modalText.REPORT_TYPE_LABEL}</label>
          <Radio.Group
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full flex"
          >
            <div className="flex gap-6">
              <Radio value="IMPORT" className="text-sm">{modalText.REPORT_TYPE_IMPORT}</Radio>
              <Radio value="EXPORT" className="text-sm">{modalText.REPORT_TYPE_EXPORT}</Radio>
            </div>
          </Radio.Group>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-on-surface-variant">{modalText.DATE_RANGE_LABEL}</label>
          <div className="flex gap-3 items-center">
            <DatePicker
              value={startDate}
              onChange={(val) => setStartDate(val)}
              format="DD/MM/YYYY"
              className="w-full h-10 rounded-xl"
              placeholder={modalText.PLACEHOLDER_START}
              style={{ width: '100%' }}
              getPopupContainer={(trigger) => trigger.parentNode as HTMLElement}
              classNames={{
                popup: 'compact-datepicker'
              }}
            />
            <span className="text-on-surface-variant font-medium">{modalText.LABEL_TO}</span>
            <DatePicker
              value={endDate}
              onChange={(val) => setEndDate(val)}
              format="DD/MM/YYYY"
              className="w-full h-10 rounded-xl"
              placeholder={modalText.PLACEHOLDER_END}
              style={{ width: '100%' }}
              getPopupContainer={(trigger) => trigger.parentNode as HTMLElement}
              classNames={{
                popup: 'compact-datepicker'
              }}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
