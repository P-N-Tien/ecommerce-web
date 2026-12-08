const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 8000;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const MAX_PRODUCT_IMAGES = 5;

export function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `${file.name}: Unsupported image format.`;
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return `${file.name}: Maximum file size is 5MB.`;
  }

  return null;
}

export async function validateImageDimensions(file: File): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);

    const invalid = bitmap.width > MAX_IMAGE_DIMENSION || bitmap.height > MAX_IMAGE_DIMENSION;

    bitmap.close();

    return invalid ? `${file.name}: Image dimensions are too large.` : null;
  } catch {
    return `${file.name}: Invalid image file.`;
  }
}
