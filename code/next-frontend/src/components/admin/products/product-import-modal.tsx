import React, { useState, useEffect } from 'react';
import { Modal, Button, Upload, Table, Progress, Typography, App, Spin } from 'antd';
import { DownloadOutlined, InboxOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import { productService } from '@/services/product-service';
import { APP_TEXT } from '@/constants/text';

const { Dragger } = Upload;
const { Text } = Typography;

interface ProductImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductImportModal({ isOpen, onClose, onSuccess }: ProductImportModalProps) {
  const { message } = App.useApp();
  
  const TEXT = APP_TEXT.ADMIN_IMPORT_MODAL;

  const validateRow = (row: any) => {
    const errors: string[] = [];
    if (!row[TEXT.COL_NAME]) errors.push(TEXT.ERR_MISSING_NAME);
    if (!row[TEXT.COL_SKU]) errors.push(TEXT.ERR_MISSING_SKU);
    
    if (!row[TEXT.COL_SUB_CAT]) errors.push(TEXT.ERR_MISSING_SUBCAT);
    if (!row[TEXT.COL_PARENT_CAT]) errors.push(TEXT.ERR_MISSING_PARENTCAT);
    
    if (!row[TEXT.COL_UNIT]) errors.push(TEXT.ERR_MISSING_UNIT);

    const price = Number(row[TEXT.COL_PRICE]);
    if (row[TEXT.COL_PRICE] === undefined || isNaN(price) || price < 0) errors.push(TEXT.ERR_INVALID_PRICE);

    return errors;
  };

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, show: false });

  useEffect(() => {
    if (isOpen) {
      setData([]);
      setLoading(false);
      setValidating(false);
      setProgress({ current: 0, total: 0, show: false });
    }
  }, [isOpen]);

  const downloadTemplate = () => {
    const ws = XLSX.utils.aoa_to_sheet([
      [
        TEXT.COL_NAME, TEXT.COL_SKU, TEXT.COL_PARENT_CAT, TEXT.COL_SUB_CAT, TEXT.COL_BRAND, TEXT.COL_PRICE, 
        TEXT.COL_UNIT, TEXT.COL_ORIGIN, TEXT.COL_STATUS, TEXT.COL_IMAGE, 
        TEXT.COL_VIDEO, TEXT.COL_SHORT_DESC, TEXT.COL_DETAIL_DESC, TEXT.COL_PRICE_LIST
      ],
      [
        'Sản phẩm mẫu', 'SP001', 'Điện tử', 'Điện thoại', 'BrandX', 100000, 
        'Cái', 'Việt Nam', 1, 'https://example.com/img1.png,https://example.com/img2.png', 
        '', 'Sản phẩm tuyệt vời', '<p>Mô tả rất chi tiết</p>', 'Lẻ:100000:1:10|Sỉ:90000:11:100'
      ]
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'product_import_template.xlsx');
  };

  const handleFileUpload = (file: File) => {
    setValidating(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        let existingSkus = new Set<string>();
        try {
          const res = await productService.getProducts({ page: 1, pageSize: 50000 });
          existingSkus = new Set(res.items.map((p: any) => p.sku));
        } catch (err) {
          console.error('Failed to fetch existing SKUs', err);
        }

        const fileSkus = new Set<string>();
        let hasErrors = false;
        
        const json = XLSX.utils.sheet_to_json(worksheet).map((row: any, i) => {
          const errors = validateRow(row);
          
          const sku = row[TEXT.COL_SKU];
          if (sku) {
            if (existingSkus.has(sku)) {
              errors.push(TEXT.ERR_SKU_EXIST);
            }
            if (fileSkus.has(sku)) {
              errors.push(TEXT.ERR_SKU_DUPLICATE);
            }
            fileSkus.add(sku);
          }
          
          if (errors.length > 0) hasErrors = true;
          return { ...row, __id: `row-${i}`, __errors: errors };
        });
        
        setData(json);
        if (hasErrors) {
          message.error(TEXT.MSG_INVALID_DATA);
        } else {
          message.success(TEXT.MSG_READ_SUCCESS.replace('{count}', String(json.length)));
        }
      } catch (error) {
        message.error(TEXT.MSG_READ_ERROR);
      } finally {
        setValidating(false);
      }
    };
    reader.readAsArrayBuffer(file);
    return false; // Ngăn chặn tự động upload của antd
  };

  const parsePriceLists = (str: string) => {
    if (!str) return [];
    try {
      const parts = str.split('|');
      return parts.map(part => {
        const [type, price, min, max] = part.split(':');
        return {
          priceType: type,
          sellingPrice: Number(price),
          minQuantity: Number(min),
          maxQuantity: max ? Number(max) : null
        };
      });
    } catch {
      return [];
    }
  };

  const handleImport = async () => {
    if (data.length === 0) return;
    
    setLoading(true);
    setProgress({ current: 0, total: data.length, show: true });
    
    let successCount = 0;
    let errorCount = 0;

    try {
      const existingCategories = await productService.getCategories();
      const existingUnits = await productService.getUnits();
      
      const categoriesMap = new Map<string, any>(); 
      const parentCategoriesMap = new Map<string, any>();
      const unitsMap = new Map<string, any>();

      existingCategories.forEach(c => {
        if (!c.parentId) {
          parentCategoriesMap.set(c.name.toLowerCase(), c);
        } else {
          const parent = existingCategories.find(p => p.id === c.parentId);
          const parentName = parent ? parent.name.toLowerCase() : '';
          categoriesMap.set(`${parentName}|${c.name.toLowerCase()}`, c);
          categoriesMap.set(`|${c.name.toLowerCase()}`, c); 
        }
      });
      existingUnits.forEach(u => unitsMap.set(u.name.toLowerCase(), u));

      for (let i = 0; i < data.length; i++) {
        const row = data[i];
        try {
          const parentName = (row[TEXT.COL_PARENT_CAT] || '').trim();
          const childName = (row[TEXT.COL_SUB_CAT] || '').trim();
          
          let categoryId: number | null = null;
          
          const childKey = `${parentName.toLowerCase()}|${childName.toLowerCase()}`;
          const childKeyAlt = `|${childName.toLowerCase()}`;
          let childCat = categoriesMap.get(childKey) || categoriesMap.get(childKeyAlt);
          
          if (!childCat) {
             let parentCatId: number | null = null;
             if (parentName) {
               let parentCat = parentCategoriesMap.get(parentName.toLowerCase());
               if (!parentCat) {
                 parentCat = await productService.createCategory({ name: parentName, parentId: null });
                 parentCategoriesMap.set(parentName.toLowerCase(), parentCat);
               }
               parentCatId = parentCat.id;
             }
             
             childCat = await productService.createCategory({ name: childName, parentId: parentCatId });
             categoriesMap.set(`${parentName.toLowerCase()}|${childName.toLowerCase()}`, childCat);
          }
          categoryId = childCat.id;

          const unitName = (row[TEXT.COL_UNIT] || '').trim();
          let unit = unitsMap.get(unitName.toLowerCase());
          if (!unit) {
            unit = await productService.createUnit(unitName);
            unitsMap.set(unitName.toLowerCase(), unit);
          }
          const unitId = unit.id;

          const payload = {
            name: row[TEXT.COL_NAME],
            sku: row[TEXT.COL_SKU],
            categoryId,
            brand: row[TEXT.COL_BRAND] || '',
            price: Number(row[TEXT.COL_PRICE]),
            quantity: 0,
            unitId,
            origin: row[TEXT.COL_ORIGIN] || '',
            status: row[TEXT.COL_STATUS] !== undefined ? Number(row[TEXT.COL_STATUS]) : 1,
            images: row[TEXT.COL_IMAGE] ? row[TEXT.COL_IMAGE].split(',').map((u: string) => u.trim()) : [],
            videoUrl: row[TEXT.COL_VIDEO] || '',
            description: row[TEXT.COL_SHORT_DESC] || '',
            detail: row[TEXT.COL_DETAIL_DESC] || '',
            importPrice: 0,
            priceLists: parsePriceLists(row[TEXT.COL_PRICE_LIST]),
            isNew: true
          };

          await productService.createProduct(payload);
          successCount++;
        } catch (error: any) {
          const respData = error.response?.data;
          const errorMsg = respData?.message || (typeof respData === 'string' ? respData : error.message) || 'Lỗi không xác định';
          console.error(`Import error row ${i}:`, JSON.stringify(respData || error.message));
          message.error(TEXT.MSG_ROW_ERROR.replace('{row}', String(i + 1)).replace('{msg}', errorMsg));
          errorCount++;
        }
        setProgress(prev => ({ ...prev, current: i + 1 }));
      }
    } catch (err) {
      console.error('Import process failed', err);
      message.error(TEXT.MSG_PREPARE_ERROR);
    }

    setLoading(false);
    
    if (errorCount === 0) {
      message.success(TEXT.MSG_IMPORT_SUCCESS.replace('{count}', String(successCount)));
    } else {
      message.warning(TEXT.MSG_IMPORT_PARTIAL.replace('{success}', String(successCount)).replace('{error}', String(errorCount)));
    }
    
    onSuccess();
    onClose();
  };

  const columns = [
    { title: TEXT.COL_NAME, dataIndex: TEXT.COL_NAME, width: 160, ellipsis: true },
    { title: TEXT.COL_SKU, dataIndex: TEXT.COL_SKU, width: 100 },
    { title: TEXT.COL_PARENT_CAT, dataIndex: TEXT.COL_PARENT_CAT, width: 120 },
    { title: TEXT.COL_SUB_CAT, dataIndex: TEXT.COL_SUB_CAT, width: 120 },
    { title: TEXT.COL_PRICE, dataIndex: TEXT.COL_PRICE, width: 100 },
    { 
      title: TEXT.COL_VALID_STATUS, 
      key: 'status',
      width: 200,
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
      width="min(800px, 95vw)"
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
          <Button icon={<DownloadOutlined />} onClick={downloadTemplate} type="primary" ghost>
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
