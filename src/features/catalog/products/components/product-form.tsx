import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, X } from 'lucide-react';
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
  productSchema,
  type ProductFormOutput,
  type ProductFormValues,
} from '@/features/catalog/products/schemas/product-schema';

type ProductFormProps = {
  product?: Product;
  categories: Category[];
  inventory?: InventoryItem;
  isSaving: boolean;
  errorMessage?: string | null;
  serverFieldErrors?: ApiFieldError[];
  onManageStock: () => void;
  onSubmit: (values: ProductInput) => Promise<void>;
};

type ProductImage = { id: string; src: string; name: string; file?: File };

const MAX_PRODUCT_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const PRODUCT_FIELD_NAMES = new Set([
  'name',
  'description',
  'slug',
  'sku',
  'price',
  'currency',
  'categoryId',
  'isActive',
]);
const CURRENCIES = [
  { code: 'USD', label: 'USD' },
  { code: 'VND', label: 'VND' },
  { code: 'EUR', label: 'EUR' },
  { code: 'GBP', label: 'GBP' },
  { code: 'JPY', label: 'JPY' },
  { code: 'CNY', label: 'CNY' },
];
const INVENTORY_ITEMS = [
  { label: 'Available', value: 0 },
  { label: 'Reserved', value: 0 },
  { label: 'Total', value: 0 },
];

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function ProductForm({
  product,
  categories,
  inventory,
  isSaving,
  errorMessage,
  serverFieldErrors = [],
  onManageStock,
  onSubmit,
}: ProductFormProps) {
  const form = useForm<ProductFormValues, unknown, ProductFormOutput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? '',
      description: product?.description ?? '',
      slug: product?.slug ?? '',
      sku: product?.sku ?? '',
      price: product ? String(product.price) : '',
      currency: product?.currency ?? 'USD',
      categoryId: product?.categoryId ?? '',
      isActive: product?.isActive ?? true,
    },
  });
  const [images, setImages] = useState<ProductImage[]>(() =>
    product?.imageUrl ? [{ id: product.imageUrl, src: product.imageUrl, name: 'Product image' }] : [],
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const imagesRef = useRef(images);
  const slugManuallyEditedRef = useRef(false);

  useEffect(() => {
    for (const error of serverFieldErrors) {
      const field = error.field
        .split('.')
        .at(-1)
        ?.replace(/_([a-z])/g, (_match, letter: string) => letter.toUpperCase());
      if (field && PRODUCT_FIELD_NAMES.has(field)) {
        form.setError(field as keyof ProductFormValues, { type: 'server', message: error.message });
      }
    }
  }, [form, serverFieldErrors]);

  function clearServerFieldError(field: keyof ProductFormValues) {
    if (form.getFieldState(field).error?.type === 'server') form.clearErrors(field);
  }

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(
    () => () => {
      imagesRef.current.forEach((image) => {
        if (image.file) URL.revokeObjectURL(image.src);
      });
    },
    [],
  );

  async function submit(values: ProductFormOutput) {
    await onSubmit({
      ...values,
      description: values.description || null,
      imageUrl: images.find((image) => !image.file)?.src ?? null,
    });
  }

  function addImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    const remainingSlots = MAX_PRODUCT_IMAGES - images.length;
    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith('image/')) errors.push(`${file.name} is not an image.`);
      else if (file.size > MAX_IMAGE_SIZE) errors.push(`${file.name} exceeds the 5 MB limit.`);
      else if (validFiles.length < remainingSlots) validFiles.push(file);
      else errors.push(`You can add up to ${MAX_PRODUCT_IMAGES} images.`);
    }

    setImages((current) => [
      ...current,
      ...validFiles.map((file) => {
        const src = URL.createObjectURL(file);
        return { id: src, src, name: file.name, file };
      }),
    ]);
    setImageError(errors.length ? errors.join(' ') : null);
  }

  function removeImage(imageId: string) {
    const image = images.find((item) => item.id === imageId);
    if (image?.file) URL.revokeObjectURL(image.src);
    setImages((current) => current.filter((item) => item.id !== imageId));
    setImageError(null);
  }

  return (
    <Form {...form}>
      <form id="product-editor-form" noValidate className="space-y-3" onSubmit={form.handleSubmit(submit)}>
        <div className="grid items-start gap-3 lg:grid-cols-10">
          <div className="lg:col-span-7 space-y-3">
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
            <section className="space-y-4 rounded-lg border bg-card p-5">
              <div>
                <span className="text-sm font-medium">Media</span>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((image, index) => (
                    <div
                      key={image.id}
                      className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border bg-muted/30"
                    >
                      <img src={image.src} alt={image.name} className="absolute inset-0 size-full object-contain" />
                      {index === 0 ? (
                        <span className="absolute bottom-2 left-2 rounded bg-background/90 px-2 py-1 text-xs font-medium">
                          Primary
                        </span>
                      ) : null}
                      <button
                        type="button"
                        aria-label={`Remove ${image.name}`}
                        onClick={() => removeImage(image.id)}
                        disabled={isSaving}
                        className="absolute right-2 top-2 rounded-full bg-background/90 p-1.5 text-foreground shadow hover:bg-background"
                      >
                        <X aria-hidden="true" className="size-4" />
                      </button>
                    </div>
                  ))}
                  {images.length < MAX_PRODUCT_IMAGES ? (
                    <label
                      htmlFor="product-images"
                      className="relative flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-dashed bg-muted/20 text-muted-foreground hover:bg-muted/40"
                    >
                      <ImagePlus aria-hidden="true" className="size-8" />
                      <span className="text-sm">Add images</span>
                      <Input
                        id="product-images"
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={addImages}
                        disabled={isSaving}
                      />
                    </label>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {images.length} / {MAX_PRODUCT_IMAGES} images
                </p>
                {imageError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {imageError}
                  </p>
                ) : null}
              </div>
            </section>
          </div>
          <div className="lg:col-span-3 space-y-3">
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
            <div className="lg:col-span-3 space-y-3">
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
            </div>
            <div className="lg:col-span-3 space-y-3">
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
        </div>

        {errorMessage ? (
          <Alert variant="destructive">
            <AlertTitle>Could not save product</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : null}
      </form>
    </Form>
  );
}
