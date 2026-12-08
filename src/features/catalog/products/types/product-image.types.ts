export type ExistingProductImage = { id: string; url: string; name: string };

export type NewProductImage = { id: string; file: File; previewUrl: string; name: string };

export type ProductImage =
  | { source: 'existing'; id: string; url: string; name: string }
  | { source: 'new'; id: string; file: File; previewUrl: string; name: string };

export type ProductImageSubmit = { existingImageIds: string[]; newImages: File[] };
