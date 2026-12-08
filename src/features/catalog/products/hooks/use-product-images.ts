import { useCallback, useEffect, useRef, useState } from 'react';

import { MAX_PRODUCT_IMAGES, validateImage, validateImageDimensions } from '../utils/image-validation';
import { ProductImage } from '@/features/catalog/products/types/product-image.types';

export function useProductImages(initialImages: ProductImage[] = []) {
  const [images, setImages] = useState<ProductImage[]>(initialImages);
  const [error, setError] = useState<string | null>(null);

  const imagesRef = useRef(images);

  const updateImages = useCallback((next: ProductImage[]) => {
    imagesRef.current = next;
    setImages(next);
  }, []);

  const addImages = useCallback(
    async (files: FileList | File[]) => {
      const selectedFiles = Array.from(files);
      const errors: string[] = [];
      const newImages: ProductImage[] = [];

      const remainingSlots = MAX_PRODUCT_IMAGES - imagesRef.current.length;

      for (const file of selectedFiles) {
        if (imagesRef.current.length + newImages.length >= MAX_PRODUCT_IMAGES) {
          errors.push(`Maximum ${MAX_PRODUCT_IMAGES} images allowed.`);
          break;
        }

        const validationError = validateImage(file);

        if (validationError) {
          errors.push(validationError);
          continue;
        }

        const dimensionError = await validateImageDimensions(file);

        if (dimensionError) {
          errors.push(dimensionError);
          continue;
        }

        const previewUrl = URL.createObjectURL(file);

        newImages.push({
          source: 'new',
          id: crypto.randomUUID(),
          file,
          previewUrl,
          name: file.name,
        });
      }

      if (newImages.length > 0) {
        updateImages([...imagesRef.current, ...newImages]);
      }

      setError(errors.length > 0 ? errors.join(' ') : null);
    },
    [updateImages],
  );

  const removeImage = useCallback(
    (imageId: string) => {
      const image = imagesRef.current.find((item) => item.id === imageId);

      if (!image) return;

      if (image.source === 'new') {
        URL.revokeObjectURL(image.previewUrl);
      }

      updateImages(imagesRef.current.filter((item) => item.id !== imageId));

      setError(null);
    },
    [updateImages],
  );

  const moveImage = useCallback(
    (imageId: string, direction: 'left' | 'right') => {
      const current = [...imagesRef.current];

      const index = current.findIndex((image) => image.id === imageId);

      if (index === -1) return;

      const targetIndex = direction === 'left' ? index - 1 : index + 1;

      if (targetIndex < 0 || targetIndex >= current.length) {
        return;
      }

      if (current[index] && current[targetIndex]) {
        [current[index], current[targetIndex]] = [current[targetIndex], current[index]];
      }

      updateImages(current);
    },
    [updateImages],
  );

  const resetImages = useCallback(
    (nextImages: ProductImage[]) => {
      imagesRef.current.forEach((image) => {
        if (image.source === 'new') {
          URL.revokeObjectURL(image.previewUrl);
        }
      });

      updateImages(nextImages);
      setError(null);
    },
    [updateImages],
  );

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => {
        if (image.source === 'new') {
          URL.revokeObjectURL(image.previewUrl);
        }
      });
    };
  }, []);

  const getSubmitData = useCallback(() => {
    return {
      existingImageIds: imagesRef.current.filter((image) => image.source === 'existing').map((image) => image.id),

      newImages: imagesRef.current.filter((image) => image.source === 'new').map((image) => image.file),
    };
  }, []);

  return {
    images,
    error,
    addImages,
    removeImage,
    moveImage,
    resetImages,
    getSubmitData,
  };
}
