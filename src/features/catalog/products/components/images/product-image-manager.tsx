import { useEffect, useState } from 'react';
import type { DragEvent } from 'react';
import { X, GripVertical } from 'lucide-react';

import { ProductImage } from '@/features/catalog/products/types/product-image.types';
import { MAX_PRODUCT_IMAGES } from '@/features/catalog/products/utils/image-validation';
import { ProductImageUploadTrigger } from '@/components/ui/ProductImageUploadTrigger';
import { cn } from '@/lib/utils/utils';
import { ImageLightbox } from '@/components/ui/image-lighbox';

type ProductImageManagerProps = {
  title?: string;
  images: ProductImage[];
  error: string | null;
  disabled?: boolean;
  onAdd: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: 'left' | 'right') => void;
  onReorder?: (fromIndex: number, toIndex: number) => void;
};

export function ProductImageManager({
  title,
  images,
  error,
  disabled = false,
  onAdd,
  onRemove,
  onMove,
  onReorder,
}: ProductImageManagerProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  const hasImages = images.length > 0;

  // Keep preview index valid when images change.
  useEffect(() => {
    if (previewIndex === null) return;

    if (images.length === 0) {
      setPreviewIndex(null);
      return;
    }

    if (previewIndex >= images.length) {
      setPreviewIndex(images.length - 1);
    }
  }, [images.length, previewIndex]);

  // Keyboard navigation for lightbox.
  useEffect(() => {
    if (previewIndex === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setPreviewIndex(null);
      }

      if (e.key === 'ArrowLeft') {
        setPreviewIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
      }

      if (e.key === 'ArrowRight') {
        setPreviewIndex((prev) => (prev !== null && prev < images.length - 1 ? prev + 1 : prev));
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewIndex, images.length]);

  function resetDragState() {
    setDraggedIndex(null);
    setDragOverIndex(null);
  }

  function handleDragStart(e: DragEvent<HTMLDivElement>, index: number) {
    if (disabled) return;

    setDraggedIndex(index);

    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/x-product-image-index', String(index));
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>, index: number) {
    e.preventDefault();

    if (disabled || draggedIndex === null || draggedIndex === index) {
      return;
    }

    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>, toIndex: number) {
    e.preventDefault();

    const rawFromIndex = e.dataTransfer.getData('application/x-product-image-index');

    if (disabled || rawFromIndex === '') {
      resetDragState();
      return;
    }

    const fromIndex = Number(rawFromIndex);

    if (!Number.isInteger(fromIndex) || fromIndex < 0 || fromIndex >= images.length || fromIndex === toIndex) {
      resetDragState();
      return;
    }

    if (onReorder) {
      onReorder(fromIndex, toIndex);
    } else {
      const item = images[fromIndex];

      if (item) {
        const direction = toIndex > fromIndex ? 'right' : 'left';
        const steps = Math.abs(toIndex - fromIndex);

        for (let i = 0; i < steps; i++) {
          onMove(item.id, direction);
        }
      }
    }

    resetDragState();
  }

  const activePreviewImage = previewIndex !== null ? images[previewIndex] : null;

  const activePreviewUrl = activePreviewImage
    ? activePreviewImage.source === 'existing'
      ? activePreviewImage.url
      : activePreviewImage.previewUrl
    : null;

  function getImageUrl(image: ProductImage) {
    return image.source === 'existing' ? image.url : image.previewUrl;
  }

  return (
    <section className="space-y-4 rounded-xl border bg-card p-5 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Media</h3>
          {hasImages && <p className="text-[11px] text-muted-foreground">Drag to reorder • Click image to preview</p>}
        </div>

        <span className="text-xs text-muted-foreground">
          {images.length}/<span className="font-bold text-black">{MAX_PRODUCT_IMAGES}</span>
        </span>
      </div>

      {/* Image Grid */}
      {!hasImages ? (
        <ProductImageUploadTrigger variant="empty" disabled={disabled} onAdd={onAdd} />
      ) : (
        <div className="grid max-w-sm grid-cols-2 gap-2.5 sm:grid-cols-4">
          {images.map((image, index) => {
            const isPrimary = index === 0;
            const isDragging = draggedIndex === index;
            const isDragOver = dragOverIndex === index;

            return (
              <div
                key={image.id}
                draggable={!disabled}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={() => {
                  if (dragOverIndex === index) {
                    setDragOverIndex(null);
                  }
                }}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={resetDragState}
                onClick={() => setPreviewIndex(index)}
                className={cn(
                  'group relative isolate transform-gpu aspect-auto cursor-zoom-in overflow-hidden rounded-lg border bg-muted/20',
                  isPrimary && 'sm:col-span-2 sm:row-span-2',
                  isDragging && 'scale-95 opacity-40 ring-2 ring-primary',
                  isDragOver && 'border-primary ring-2 ring-primary ring-offset-2',
                )}
              >
                <img
                  src={getImageUrl(image)}
                  alt={image.name}
                  draggable={false}
                  className="size-full bg-muted/20 rounded-lg border object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                />
                {/* Drag Handle */}
                {!disabled && (
                  <div
                    title="Drag to reorder"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-2 top-2 cursor-grab rounded-lg border bg-background/95 p-1 text-muted-foreground opacity-0 shadow-xs transition-opacity active:cursor-grabbing group-hover:opacity-100"
                  >
                    <GripVertical className="size-3.5" />
                  </div>
                )}

                {/* Actions */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-4 top-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  <button
                    type="button"
                    aria-label={`Remove ${image.name}`}
                    disabled={disabled}
                    onClick={() => onRemove(image.id)}
                    className="rounded-lg border bg-background/95 p-1.5 text-destructive shadow-xs hover:bg-destructive hover:text-destructive-foreground disabled:opacity-40"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Add Image */}
          {images.length < MAX_PRODUCT_IMAGES && (
            <ProductImageUploadTrigger variant="grid" disabled={disabled} onAdd={onAdd} />
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      {activePreviewImage && activePreviewUrl && previewIndex !== null && (
        <ImageLightbox
          isOpen
          images={images.map((img) => ({
            src: getImageUrl(img),
            alt: img.name,
          }))}
          initialIndex={previewIndex}
          onClose={() => setPreviewIndex(null)}
          title={title || 'Image Preview'}
        />
      )}
    </section>
  );
}
