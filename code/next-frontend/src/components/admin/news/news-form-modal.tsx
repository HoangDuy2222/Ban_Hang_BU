'use client';

import React, { useState, useEffect } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Switch,
  Button,
  Divider,
  Spin,
  App,
} from 'antd';
import { Plus } from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import { NEWS_BADGE_THEMES, NEWS_STATUS, NEWS_UI_SIZES } from '@/constants/news';
import { newsArticleSchema, newsCategorySchema } from '@/schemas/news';
import { adminNewsService } from '@/services/admin/news-service';
import { authService } from '@/services/auth-service';
import { normalizeArticleHtml } from '@/utils/news-utils';
import ImageUploader from '@/components/admin/products/image-uploader';
import RichTextEditor from '@/components/admin/products/rich-text-editor';
import type { NewsArticle, NewsArticlePayload, NewsCategory } from '@/types/news';
import type { Product } from '@/types/product';

interface NewsFormModalProps {
  isOpen: boolean;
  articleId?: number | null;
  categories: NewsCategory[];
  onCategoriesChange: (nextCategories: NewsCategory[]) => void;
  onClose: () => void;
  onSuccess: () => void;
}

interface ArticleFormFields {
  title: string;
  categoryId?: number;
  authorName: string;
  status: number;
  readingMinutes: number;
  isFeatured: boolean;
  thumbnailUrl?: string;
  imageCaption?: string;
  summary?: string;
  content: string;
  medicalNote?: string;
  tagsInput?: string;
  suggestedProductIds?: number[];
}

export default function NewsFormModal({
  isOpen,
  articleId,
  categories,
  onCategoriesChange,
  onClose,
  onSuccess,
}: NewsFormModalProps) {
  const [form] = Form.useForm<ArticleFormFields>();
  const { message } = App.useApp();

  const [loadedArticleId, setLoadedArticleId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryTheme, setNewCategoryTheme] = useState<string>(NEWS_BADGE_THEMES.BLUE);
  const [creatingCategory, setCreatingCategory] = useState(false);

  const isEditMode = Boolean(articleId);
  const loadingDetail = Boolean(isOpen && articleId && loadedArticleId !== articleId);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;

    adminNewsService
      .getAvailableProducts()
      .then((prods) => {
        if (!cancelled) {
          setAvailableProducts(prods);
        }
      })
      .catch((err) => {
        console.error(err);
      });

    if (articleId) {
      adminNewsService
        .getArticleById(articleId)
        .then((detail: NewsArticle) => {
          if (cancelled) {
            return;
          }
          setThumbnailUrl(detail.thumbnailUrl || '');
          form.setFieldsValue({
            title: detail.title,
            categoryId: detail.categoryId ?? categories[0]?.id,
            authorName: detail.authorName,
            status: detail.status,
            readingMinutes: detail.readingMinutes || NEWS_UI_SIZES.DEFAULT_READING_MINUTES,
            isFeatured: Boolean(detail.isFeatured),
            thumbnailUrl: detail.thumbnailUrl || '',
            imageCaption: detail.imageCaption || '',
            summary: detail.summary || '',
            content: detail.content || '',
            medicalNote: detail.medicalNote || '',
            tagsInput: detail.tags?.join(', ') || '',
            suggestedProductIds: detail.suggestedProductIds || [],
          });
          setLoadedArticleId(articleId);
        })
        .catch((err) => {
          console.error(err);
          if (!cancelled) {
            message.error(APP_TEXT.ADMIN_NEWS.FETCH_ERROR);
            setLoadedArticleId(articleId);
          }
        });
    } else {
      void Promise.resolve().then(() => {
        if (cancelled) {
          return;
        }
        const currentUser = authService.getUser();
        setLoadedArticleId(null);
        setThumbnailUrl('');
        form.resetFields();
        form.setFieldsValue({
          title: '',
          categoryId: categories[0]?.id,
          authorName: currentUser?.fullName || '',
          status: NEWS_STATUS.PUBLISHED,
          readingMinutes: NEWS_UI_SIZES.DEFAULT_READING_MINUTES,
          isFeatured: false,
          thumbnailUrl: '',
          imageCaption: '',
          summary: '',
          content: '',
          medicalNote: '',
          tagsInput: '',
          suggestedProductIds: [],
        });
      });
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, articleId, categories, form, message]);

  const handleAddCategory = async () => {
    const parsed = newsCategorySchema.safeParse({
      name: newCategoryName,
      badgeTheme: newCategoryTheme,
    });
    if (!parsed.success) {
      message.warning(
        parsed.error.issues[0]?.message || APP_TEXT.VALIDATION.NEWS_CATEGORY_NAME_MIN
      );
      return;
    }

    try {
      setCreatingCategory(true);
      const created = await adminNewsService.createCategory({
        name: parsed.data.name,
        badgeTheme: parsed.data.badgeTheme,
      });
      const updated = [...categories, created];
      onCategoriesChange(updated);
      form.setFieldValue('categoryId', created.id);
      setNewCategoryName('');
      message.success(APP_TEXT.ADMIN_NEWS.CATEGORY_CREATE_SUCCESS);
    } catch (err) {
      console.error(err);
      message.error(APP_TEXT.ADMIN_NEWS.CATEGORY_CREATE_ERROR);
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleSubmit = async () => {
    const rawValues = form.getFieldsValue();
    const candidate = {
      ...rawValues,
      thumbnailUrl,
    };

    const parsed = newsArticleSchema.safeParse(candidate);
    if (!parsed.success) {
      const fieldErrors = parsed.error.issues.map((issue) => ({
        name: issue.path[0] as keyof ArticleFormFields,
        errors: [issue.message],
      }));
      form.setFields(fieldErrors);
      return;
    }

    const valid = parsed.data;
    const tags = (valid.tagsInput || '')
      .split(',')
      .map((item) => item.trim().replace(/^#+/, ''))
      .filter((item) => item.length > 0);

    const payload: NewsArticlePayload = {
      title: valid.title,
      categoryId: valid.categoryId,
      authorName: valid.authorName,
      summary: valid.summary?.trim() || undefined,
      content: normalizeArticleHtml(valid.content),
      thumbnailUrl: thumbnailUrl || undefined,
      imageCaption: valid.imageCaption?.trim() || undefined,
      medicalNote: valid.medicalNote?.trim() || undefined,
      tags,
      readingMinutes: valid.readingMinutes || NEWS_UI_SIZES.DEFAULT_READING_MINUTES,
      isFeatured: Boolean(valid.isFeatured),
      status: valid.status,
      suggestedProductIds: valid.suggestedProductIds || [],
    };

    try {
      setSubmitting(true);
      if (articleId) {
        await adminNewsService.updateArticle(articleId, payload);
        message.success(APP_TEXT.ADMIN_NEWS.UPDATE_SUCCESS);
      } else {
        await adminNewsService.createArticle(payload);
        message.success(APP_TEXT.ADMIN_NEWS.CREATE_SUCCESS);
      }
      setLoadedArticleId(null);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      message.error(APP_TEXT.ADMIN_NEWS.SAVE_ERROR);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setLoadedArticleId(null);
    onClose();
  };

  return (
    <Modal
      open={isOpen}
      onCancel={handleClose}
      title={
        <span className="text-lg font-extrabold text-on-surface">
          {isEditMode
            ? APP_TEXT.ADMIN_NEWS.MODAL_EDIT_TITLE
            : APP_TEXT.ADMIN_NEWS.MODAL_CREATE_TITLE}
        </span>
      }
      width={NEWS_UI_SIZES.MODAL_WIDTH_FORM}
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={handleClose} disabled={submitting}>
          {APP_TEXT.ADMIN_NEWS.BTN_CANCEL}
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={submitting}
          onClick={() => void handleSubmit()}
        >
          {isEditMode ? APP_TEXT.ADMIN_NEWS.BTN_UPDATE : APP_TEXT.ADMIN_NEWS.BTN_SAVE}
        </Button>,
      ]}
    >
      {loadingDetail ? (
        <div className="py-16 flex justify-center">
          <Spin size="large" />
        </div>
      ) : (
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item name="title" label={APP_TEXT.ADMIN_NEWS.FORM_TITLE} required>
            <Input
              placeholder={APP_TEXT.ADMIN_NEWS.FORM_TITLE_PLACEHOLDER}
              size="large"
            />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item name="categoryId" label={APP_TEXT.ADMIN_NEWS.FORM_CATEGORY} required>
              <Select
                placeholder={APP_TEXT.ADMIN_NEWS.FORM_CATEGORY_PLACEHOLDER}
                options={categories.map((cat) => ({
                  value: cat.id,
                  label: cat.name,
                }))}
                popupRender={(menu) => (
                  <>
                    {menu}
                    <Divider className="my-2!" />
                    <div
                      className="px-2 pb-2 flex flex-col gap-2"
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      <Input
                        size="small"
                        placeholder={APP_TEXT.ADMIN_NEWS.FORM_NEW_CATEGORY_PLACEHOLDER}
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                      />
                      <div className="flex items-center gap-2">
                        <Select
                          size="small"
                          value={newCategoryTheme}
                          onChange={setNewCategoryTheme}
                          className="flex-1 min-w-0"
                          options={[
                            {
                              value: NEWS_BADGE_THEMES.BLUE,
                              label: APP_TEXT.ADMIN_NEWS.BADGE_THEME_BLUE,
                            },
                            {
                              value: NEWS_BADGE_THEMES.GREEN,
                              label: APP_TEXT.ADMIN_NEWS.BADGE_THEME_GREEN,
                            },
                            {
                              value: NEWS_BADGE_THEMES.ORANGE,
                              label: APP_TEXT.ADMIN_NEWS.BADGE_THEME_ORANGE,
                            },
                          ]}
                        />
                        <Button
                          size="small"
                          type="primary"
                          loading={creatingCategory}
                          icon={<Plus className="w-3.5 h-3.5" />}
                          onClick={() => void handleAddCategory()}
                          className="shrink-0"
                        >
                          {APP_TEXT.ADMIN_NEWS.FORM_BTN_ADD_CATEGORY}
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              />
            </Form.Item>

            <Form.Item name="authorName" label={APP_TEXT.ADMIN_NEWS.FORM_AUTHOR} required>
              <Input placeholder={APP_TEXT.ADMIN_NEWS.FORM_AUTHOR_PLACEHOLDER} />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <Form.Item name="status" label={APP_TEXT.ADMIN_NEWS.FORM_STATUS}>
              <Select
                options={[
                  {
                    value: NEWS_STATUS.PUBLISHED,
                    label: APP_TEXT.ADMIN_NEWS.STATUS_PUBLISHED,
                  },
                  {
                    value: NEWS_STATUS.DRAFT,
                    label: APP_TEXT.ADMIN_NEWS.STATUS_DRAFT,
                  },
                  {
                    value: NEWS_STATUS.HIDDEN,
                    label: APP_TEXT.ADMIN_NEWS.STATUS_HIDDEN,
                  },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="readingMinutes"
              label={APP_TEXT.ADMIN_NEWS.FORM_READING_MINUTES}
            >
              <InputNumber
                min={1}
                max={NEWS_UI_SIZES.MAX_READING_MINUTES}
                className="w-full!"
              />
            </Form.Item>

            <Form.Item
              name="isFeatured"
              label={APP_TEXT.ADMIN_NEWS.FORM_FEATURED}
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </div>

          <div className="mb-4">
            <ImageUploader
              defaultImage={thumbnailUrl}
              onUploadSuccess={(url) => {
                setThumbnailUrl(url);
                form.setFieldValue('thumbnailUrl', url);
              }}
            />
          </div>

          <Form.Item
            name="imageCaption"
            label={APP_TEXT.ADMIN_NEWS.FORM_IMAGE_CAPTION}
          >
            <Input placeholder={APP_TEXT.ADMIN_NEWS.FORM_IMAGE_CAPTION_PLACEHOLDER} />
          </Form.Item>

          <Form.Item name="summary" label={APP_TEXT.ADMIN_NEWS.FORM_SUMMARY}>
            <Input.TextArea
              rows={NEWS_UI_SIZES.SUMMARY_ROWS}
              placeholder={APP_TEXT.ADMIN_NEWS.FORM_SUMMARY_PLACEHOLDER}
            />
          </Form.Item>

          <Form.Item
            name="content"
            label={APP_TEXT.ADMIN_NEWS.FORM_CONTENT}
            required
          >
            <RichTextEditor
              placeholder={APP_TEXT.ADMIN_NEWS.FORM_CONTENT_PLACEHOLDER}
            />
          </Form.Item>

          <Form.Item
            name="medicalNote"
            label={APP_TEXT.ADMIN_NEWS.FORM_MEDICAL_NOTE}
          >
            <Input.TextArea
              rows={NEWS_UI_SIZES.MEDICAL_NOTE_ROWS}
              placeholder={APP_TEXT.ADMIN_NEWS.FORM_MEDICAL_NOTE_PLACEHOLDER}
            />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item name="tagsInput" label={APP_TEXT.ADMIN_NEWS.FORM_TAGS}>
              <Input placeholder={APP_TEXT.ADMIN_NEWS.FORM_TAGS_PLACEHOLDER} />
            </Form.Item>

            <Form.Item
              name="suggestedProductIds"
              label={APP_TEXT.ADMIN_NEWS.FORM_SUGGESTED_PRODUCTS}
            >
              <Select
                mode="multiple"
                allowClear
                placeholder={APP_TEXT.ADMIN_NEWS.FORM_SUGGESTED_PRODUCTS_PLACEHOLDER}
                optionFilterProp="label"
                options={availableProducts.map((p) => ({
                  value: p.id,
                  label: p.sku ? `${p.name} (${p.sku})` : p.name,
                }))}
              />
            </Form.Item>
          </div>
        </Form>
      )}
    </Modal>
  );
}
