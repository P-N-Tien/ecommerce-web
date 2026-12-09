import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import type { Category } from '@/features/catalog/categories/types';
import type { Product, ProductInput } from '@/features/catalog/products/types';
import type { InventoryItem } from '@/features/inventory/types';
import type { ApiFieldError } from '@/lib/api/parse-api-error';

import {
  PRODUCT_FIELD_NAMES,
  productSchema,
  type ProductFormOutput,
  type ProductFormValues,
} from '@/features/catalog/products/schemas/product-schema';

import { CURRENCIES } from '@/constants/currency';
import { slugify } from '@/lib/utils/string';

import { useProductImages } from '@/features/catalog/products/hooks/use-product-images';
import { ProductImageManager } from '@/features/catalog/products/components/images/product-image-manager';
import type { ProductImage, ProductImageSubmit } from '@/features/catalog/products/types/product-image.types';

type ProductFormProps = {
  product?: Product;
  categories: Category[];
  inventory?: InventoryItem;
  isSaving: boolean;
  errorMessage?: string | null;
  serverFieldErrors?: ApiFieldError[];
  onManageStock: () => void;
  onSubmit: (values: ProductInput, images: ProductImageSubmit) => Promise<void>;
};

function getProductDefaultValues(product?: Product): ProductFormValues {
  return {
    name: product?.name ?? '',
    description: product?.description ?? '',
    slug: product?.slug ?? '',
    sku: product?.sku ?? '',
    price: product?.price != null ? String(product.price) : '',
    currency: product?.currency ?? 'USD',
    categoryId: product?.categoryId ?? '',
    isActive: product?.isActive ?? true,
  };
}

function getProductInitialImages(product?: Product): ProductImage[] {
  if (!product?.imageUrl) {
    return [];
  }

  return [
    {
      source: 'existing',
      id: product.imageUrl,
      url: product.imageUrl,
      name: 'Product image',
    },
  ];
}

export function ProductForm({
  product,
  categories,
  isSaving,
  errorMessage,
  serverFieldErrors = [],
  onSubmit,
}: ProductFormProps) {
  const defaultValues = useMemo(() => getProductDefaultValues(product), [product]);

  const form = useForm<ProductFormValues, unknown, ProductFormOutput>({
    resolver: zodResolver(productSchema),
    defaultValues,
  });

  const initialImages = useMemo(() => getProductInitialImages(product), [product?.imageUrl]);

  const imageManager = useProductImages(initialImages);

  const slugManuallyEditedRef = useRef(false);

  useEffect(() => {
    imageManager.resetImages(initialImages);
  }, [initialImages, imageManager.resetImages]);

  useEffect(() => {
    for (const error of serverFieldErrors) {
      const field = error.field
        .split('.')
        .at(-1)
        ?.replace(/_([a-z])/g, (_match, letter: string) => letter.toUpperCase());

      if (field && PRODUCT_FIELD_NAMES.has(field)) {
        form.setError(field as keyof ProductFormValues, {
          type: 'server',
          message: error.message,
        });
      }
    }
  }, [form, serverFieldErrors]);

  function clearServerFieldError(field: keyof ProductFormValues) {
    if (form.getFieldState(field).error?.type === 'server') {
      form.clearErrors(field);
    }
  }

  async function submit(values: ProductFormOutput) {
    const imageData = imageManager.getSubmitData();

    await onSubmit(
      { ...values, description: values.description || null, imageUrl: product?.imageUrl ?? '' },
      imageData,
    );
  }

  return (
    <Form {...form}>
      <form id="product-editor-form" noValidate className="space-y-3" onSubmit={form.handleSubmit(submit)}>
        <div className="grid items-start gap-3 lg:grid-cols-10">
          <div className="space-y-3 lg:col-span-7">
            {/* Product information */}
            <section className="space-y-4 rounded-lg border bg-card p-5">
              <FormField
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Name</FormLabel>

                    <FormControl>
                      <Input
                        {...field}
                        disabled={isSaving}
                        onChange={(event) => {
                          field.onChange(event);
                          clearServerFieldError('name');
                          if (!slugManuallyEditedRef.current) {
                            form.setValue('slug', slugify(event.target.value), {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                            clearServerFieldError('slug');
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Slug</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={isSaving}
                        onChange={(event) => {
                          slugManuallyEditedRef.current = true;
                          field.onChange(event);
                          clearServerFieldError('slug');
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
                <FormField
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required>Price</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          min="0.01"
                          step="0.01"
                          disabled={isSaving}
                          onChange={(event) => {
                            field.onChange(event);
                            clearServerFieldError('price');
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required>Currency</FormLabel>
                      <FormControl>
                        <Select
                          {...field}
                          disabled={isSaving}
                          onChange={(event) => {
                            field.onChange(event);
                            clearServerFieldError('currency');
                          }}
                        >
                          {!CURRENCIES.some(({ code }) => code === product?.currency) && product?.currency ? (
                            <option value={product.currency}>{product.currency}</option>
                          ) : null}
                          {CURRENCIES.map((currency) => (
                            <option key={currency.code} value={currency.code}>
                              {currency.label}
                            </option>
                          ))}
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={3}
                        disabled={isSaving}
                        placeholder="Describe the product"
                        onChange={(event) => {
                          field.onChange(event);

                          clearServerFieldError('description');
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            {/* Product images */}
            <ProductImageManager
              images={imageManager.images}
              error={imageManager.error}
              disabled={isSaving}
              onAdd={imageManager.addImages}
              onRemove={imageManager.removeImage}
              onMove={imageManager.moveImage}
              title={product?.name}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-3 lg:col-span-3">
            <section className="space-y-4 rounded-lg border bg-card p-4">
              <FormField
                name="isActive"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Status</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value ? 'active' : 'inactive'}
                        onChange={(event) => {
                          field.onChange(event.target.value === 'active');

                          clearServerFieldError('isActive');
                        }}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                        disabled={isSaving}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            <section className="space-y-4 rounded-lg border bg-card p-4">
              <FormField
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Category</FormLabel>
                    <FormControl>
                      <Select
                        {...field}
                        disabled={isSaving}
                        onChange={(event) => {
                          field.onChange(event);

                          clearServerFieldError('categoryId');
                        }}
                      >
                        <option value="">Select category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>

            <section className="space-y-4 rounded-lg border bg-card p-4">
              <FormField
                name="sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>SKU</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={isSaving}
                        onChange={(event) => {
                          field.onChange(event);

                          clearServerFieldError('sku');
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </section>
          </div>
        </div>

        {errorMessage && (
          <Alert variant="destructive">
            <AlertTitle>Could not save product</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
      </form>
    </Form>
  );
}
