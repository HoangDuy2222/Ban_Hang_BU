import React, { useState, useEffect } from 'react';
import { Modal, Button, Upload, Table, Progress, Typography, App, Spin } from 'antd';
import { DownloadOutlined, InboxOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import { productService } from '@/services/product-service';
import { inventoryService } from '@/services/inventory-service';
import { APP_TEXT } from '@/constants/text';

const { Dragger } = Upload;
const { Text } = Typography;

interface InventoryImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function InventoryImportModal({ isOpen, onClose, onSuccess }: InventoryImportModalProps) {
  const { message } = App.useApp();
  
  const TEXT = APP_TEXT.ADMIN_INVENTORY.EXCEL_IMPORT_MODAL;

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, show: false });

  useEffect(() => {
    if (isOpen) {
      setData([]);
      setLoading(false);
      setValidating(false);
      setProgress({ current: 0, total: 0, show: false });
    }
  }, [isOpen]);

  const validateRow = (row: any, productMap: Map<string, { productId: number; name: string }>) => {
    const errors: string[] = [];
    const sku = (row[TEXT.COL_SKU] || '').toString().trim();
    
    if (!sku) {
      errors.push(TEXT.ERR_SKU_REQUIRED);
    } else if (!productMap.has(sku.toLowerCase())) {
      errors.push(TEXT.ERR_SKU_NOT_FOUND);
    }

    const qty = Number(row[TEXT.COL_QUANTITY]);
    if (row[TEXT.COL_QUANTITY] === undefined || isNaN(qty) || qty === 0) {
      errors.push(TEXT.ERR_INVALID_QTY);
    }

    const importPrice = Number(row[TEXT.COL_IMPORT_PRICE]);
    if (row[TEXT.COL_IMPORT_PRICE] === undefined || isNaN(importPrice) || importPrice === 0) {
      errors.push(TEXT.ERR_INVALID_IMPORT_PRICE);
    }

    if (!isNaN(qty) && !isNaN(importPrice) && qty !== 0 && importPrice !== 0) {
      if ((qty > 0 && importPrice < 0) || (qty < 0 && importPrice > 0)) {
        errors.push(TEXT.ERR_QTY_PRICE_SIGN);
      }
    }

    const sellingPriceVal = row[TEXT.COL_SELLING_PRICE];
    if (sellingPriceVal !== undefined && sellingPriceVal !== '') {
      const sellingPrice = Number(sellingPriceVal);
      if (isNaN(sellingPrice) || sellingPrice <= 0) {
        errors.push(TEXT.ERR_INVALID_SELLING_PRICE);
      }
    }

    return errors;
  };

  const downloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      const res = await productService.getProducts({ page: 1, pageSize: 50000 });
      const headers = [
        TEXT.COL_SKU,
        TEXT.COL_QUANTITY,
        TEXT.COL_IMPORT_PRICE,
        TEXT.COL_SELLING_PRICE,
        TEXT.COL_NOTE
      ];
      
      const rows: any[][] = [headers];
      
      // Populate template with all available SKUs in the system
      if (res && res.items) {
        res.items.forEach((p: any) => {
          if (p.sku) {
            rows.push([p.sku.trim(), '', '', '', '']);
          }
        });
      }

      // Fallback row if no product SKUs found
      if (rows.length === 1) {
        rows.push(['SP001', 100, 15000000, 180000, 'Lô mẫu']);
      }

      const ws = XLSX.utils.aoa_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'InventoryImport');
      XLSX.writeFile(wb, 'inventory_import_template.xlsx');
      message.success(TEXT.MSG_TEMPLATE_DOWNLOAD_SUCCESS);
    } catch (err) {
      console.error(err);
      message.error(TEXT.MSG_TEMPLATE_DOWNLOAD_ERROR);
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleFileUpload = (file: File) => {
    setValidating(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const fileData = e.target?.result;
        const workbook = XLSX.read(fileData, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Fetch all products to match SKU to product IDs
        const productMap = new Map<string, { productId: number; name: string }>();
        try {
          const res = await productService.getProducts({ page: 1, pageSize: 50000 });
          res.items.forEach((p: any) => {
            if (p.sku) {
              productMap.set(p.sku.toLowerCase().trim(), { productId: p.id, name: p.name });
            }
          });
        } catch (err) {
          console.error('Failed to fetch products', err);
          message.error(TEXT.MSG_PREPARE_ERROR);
          setValidating(false);
          return;
        }

        let hasErrors = false;
        const json = XLSX.utils.sheet_to_json(worksheet).map((row: any, i) => {
          const errors = validateRow(row, productMap);
          const sku = (row[TEXT.COL_SKU] || '').toString().trim();
          const mappedProduct = productMap.get(sku.toLowerCase());

          if (errors.length > 0) hasErrors = true;
          return {
            ...row,
            __id: `row-${i}`,
            __errors: errors,
            __productId: mappedProduct?.productId || null,
            __productName: mappedProduct?.name || 'N/A'
          };
        });
        
        // --- Global sign consistency check ---
        // All valid rows must have the same sign for quantity.
        // Determine dominant sign from first valid row.
        const validRows = json.filter(r => r.__errors.length === 0);
        if (validRows.length > 0) {
          const firstQty = Number(validRows[0][TEXT.COL_QUANTITY]);
          const dominantNegative = firstQty < 0;
          let signMismatch = false;
          json.forEach(row => {
            if (row.__errors.length > 0) return; // skip already-errored rows
            const qty = Number(row[TEXT.COL_QUANTITY]);
            const isNeg = qty < 0;
            if (isNeg !== dominantNegative) {
              row.__errors.push(TEXT.ERR_GLOBAL_SIGN_MISMATCH);
              signMismatch = true;
            }
          });
          if (signMismatch) hasErrors = true;
        }
        // --- End sign consistency check ---

        setData(json);
        if (hasErrors) {
          message.error(TEXT.MSG_INVALID_DATA);
        } else {
          message.success(TEXT.MSG_READ_SUCCESS.replace('{count}', String(json.length)));
        }
      } catch (error) {
        console.error(error);
        message.error(TEXT.MSG_READ_ERROR);
      } finally {
        setValidating(false);
      }
    };
    reader.readAsArrayBuffer(file);
    return false; // Prevent auto upload
  };

  const handleImport = async () => {
    if (data.length === 0) return;
    
    setLoading(true);
    
    try {
      const items = data.map((row) => {
        const productId = row.__productId;
        const quantity = Number(row[TEXT.COL_QUANTITY]);
        const importPrice = Number(row[TEXT.COL_IMPORT_PRICE]);
        
        let sellingPrice: number | undefined = undefined;
        const sellingPriceVal = row[TEXT.COL_SELLING_PRICE];
        if (sellingPriceVal !== undefined && sellingPriceVal !== '') {
          sellingPrice = Number(sellingPriceVal);
        }

        const note = row[TEXT.COL_NOTE] ? String(row[TEXT.COL_NOTE]).trim() : undefined;

        return {
          productId,
          quantity,
          importPrice,
          sellingPrice,
          note
        };
      });

      await inventoryService.addStockBulk({
        note: TEXT.DEFAULT_BULK_NOTE,
        items
      });

      message.success(TEXT.MSG_IMPORT_SUCCESS.replace('{count}', String(items.length)));
      onSuccess();
      onClose();
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || TEXT.ERR_UNKNOWN;
      console.error(`Import stock bulk error:`, error);
      message.error(`${TEXT.MSG_IMPORT_FAILED}${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: TEXT.COL_SKU, dataIndex: TEXT.COL_SKU, width: 110 },
    { title: APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.PRODUCT_INFO, dataIndex: '__productName', width: 180, ellipsis: true },
    { title: TEXT.COL_QUANTITY, dataIndex: TEXT.COL_QUANTITY, width: 90, render: (v: any) => Number(v).toLocaleString() },
    { title: TEXT.COL_IMPORT_PRICE, dataIndex: TEXT.COL_IMPORT_PRICE, width: 120, render: (v: any) => Number(v).toLocaleString() },
    { title: TEXT.COL_SELLING_PRICE, dataIndex: TEXT.COL_SELLING_PRICE, width: 120, render: (v: any) => v ? Number(v).toLocaleString() : '—' },
    { 
      title: TEXT.COL_VALID_STATUS, 
      key: 'status',
      width: 180,
      render: (_: any, record: any) => {
        if (record.__errors && record.__errors.length > 0) {
          return (
            <div className="flex flex-col gap-1 items-start">
              {record.__errors.map((err: string, i: number) => (
                <span key={i} className="text-[11px] text-error bg-error/10 px-1.5 py-0.5 rounded border border-error/20 inline-block">
                  {err}
                </span>
              ))}
            </div>
          );
        }
        return <span className="text-[11px] text-success-green bg-success-green/10 px-1.5 py-0.5 rounded border border-success-green/20 inline-block">{TEXT.STATUS_VALID}</span>;
      }
    }
  ];

  const hasInvalidData = data.some(row => row.__errors && row.__errors.length > 0);

  return (
    <Modal
      title={<div className="text-xl font-bold">{TEXT.TITLE}</div>}
      open={isOpen}
      onCancel={onClose}
      width="min(850px, 95vw)"
      footer={[
        <Button key="cancel" onClick={onClose} disabled={loading}>
          {TEXT.BTN_CANCEL}
        </Button>,
        <Button 
          key="import" 
          type="primary" 
          disabled={data.length === 0 || hasInvalidData} 
          loading={loading} 
          onClick={handleImport}
        >
          {TEXT.BTN_IMPORT} {hasInvalidData ? TEXT.BTN_IMPORT_DISABLED : ''}
        </Button>
      ]}
    >
      <div className="space-y-6 pt-4">
        <div className="flex justify-between items-center bg-primary/5 p-4 rounded-xl border border-primary/10">
          <div>
            <div className="font-semibold text-primary mb-1">{TEXT.DOWNLOAD_TEMPLATE_TITLE}</div>
            <div className="text-sm text-on-surface-variant">
              {TEXT.DOWNLOAD_TEMPLATE_DESC}
            </div>
          </div>
          <Button 
            icon={<DownloadOutlined />} 
            onClick={downloadTemplate} 
            type="primary" 
            ghost
            loading={downloadingTemplate}
          >
            {TEXT.BTN_DOWNLOAD}
          </Button>
        </div>

        <Dragger
          accept=".xlsx,.xls,.csv"
          beforeUpload={handleFileUpload}
          showUploadList={false}
          disabled={loading || validating}
          className="bg-surface-container hover:border-primary transition-all"
        >
          <div className="ant-upload-drag-icon">
            {validating ? <Spin size="large" /> : <InboxOutlined className="text-primary opacity-70" />}
          </div>
          <div className="ant-upload-text font-semibold text-on-surface">
            {validating ? TEXT.DRAG_DROP_VALIDATING : TEXT.DRAG_DROP_TEXT}
          </div>
          <div className="ant-upload-hint text-on-surface-variant text-sm px-8">
            {TEXT.DRAG_DROP_HINT}
          </div>
        </Dragger>

        {data.length > 0 && !progress.show && (
          <div className="mt-4">
            <div className="font-semibold mb-2 flex justify-between items-center">
              <span>{TEXT.PREVIEW_DATA}</span>
              <div className="flex gap-2">
                {hasInvalidData && (
                  <span className="text-error bg-error/10 px-2 py-0.5 rounded-full text-xs font-bold border border-error/20">
                    {data.filter(r => r.__errors.length > 0).length} {TEXT.ROWS_ERROR}
                  </span>
                )}
                <span className="text-success-green bg-success-green/10 px-2 py-0.5 rounded-full text-xs font-bold border border-success-green/20">
                  {data.filter(r => r.__errors.length === 0).length} {TEXT.ROWS_VALID}
                </span>
              </div>
            </div>
            <Table 
              dataSource={data} 
              columns={columns} 
              rowKey="__id" 
              size="small"
              scroll={{ y: 240 }}
              pagination={false}
              bordered
            />
          </div>
        )}

        {progress.show && (
          <div className="bg-surface-variant/50 p-6 rounded-xl border border-outline-variant text-center space-y-2 mt-4">
            <div className="font-medium text-on-surface">{TEXT.IMPORTING_PROGRESS}</div>
            <Progress 
              percent={Math.round((progress.current / progress.total) * 100)} 
              status="active" 
              strokeColor="var(--success-green)"
            />
            <div className="text-sm text-on-surface-variant">
              {progress.current} / {progress.total}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
