import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(255, 'Use 255 characters or fewer'),
  description: z.string().trim().max(5000, 'Use 5,000 characters or fewer'),
  slug: z.string().trim().min(1, 'Slug is required').max(255, 'Use 255 characters or fewer'),
  sku: z.string().trim().min(1, 'SKU is required').max(100, 'Use 100 characters or fewer'),
  price: z
    .string()
    .trim()
    .min(1, 'Price is required')
    .refine((value) => Number.isFinite(Number(value)) && Number(value) > 0, 'Price must be greater than 0')
    .transform(Number),
  currency: z
    .string()
    .trim()
    .length(3, 'Currency must be a 3-letter code')
    .transform((value) => value.toUpperCase()),
  categoryId: z.string().trim().min(1, 'Category is required'),
  isActive: z.boolean().default(true),
});

export type ProductFormValues = z.input<typeof productSchema>;
export type ProductFormOutput = z.output<typeof productSchema>;

export const PRODUCT_FIELD_NAMES = new Set([
  'name',
  'description',
  'slug',
  'sku',
  'price',
  'currency',
  'categoryId',
  'isActive',
]);
