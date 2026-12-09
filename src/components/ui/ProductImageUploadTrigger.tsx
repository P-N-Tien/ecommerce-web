import { useRef, useState } from 'react';
import { Plus, UploadCloud } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils/utils';

type ProductImageUploadTriggerProps = {
  variant?: 'empty' | 'grid';
  disabled?: boolean;
  onAdd: (files: FileList | File[]) => void;
};

export function ProductImageUploadTrigger({
  variant = 'grid',
  disabled = false,
  onAdd,
}: ProductImageUploadTriggerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.currentTarget.files;
    if (files?.length) {
      onAdd(files);
    }
    event.currentTarget.value = '';
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    const files = event.dataTransfer.files;
    if (files?.length) {
      onAdd(files);
    }
  }

  const sharedInput = (
    <Input
      ref={inputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp"
      multiple
      className="hidden"
      disabled={disabled}
      onChange={handleChange}
    />
  );

  // Giao diện khi chưa có ảnh nào (Shopify Empty Dropzone)
  if (variant === 'empty') {
    return (
      <>
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/10 p-6 text-center transition-colors',
            isDragging ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground/50 hover:bg-muted/30',
            disabled && 'cursor-not-allowed opacity-50',
          )}
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-medium shadow-xs">
              <UploadCloud className="size-3.5" />
              Upload new
            </span>
          </div>
          <p className="text-xs text-muted-foreground">Accepts images (JPG, PNG, WebP) or drag and drop here</p>
        </div>
        {sharedInput}
      </>
    );
  }

  // Giao diện ô vuông dấu "+" ở cuối lưới ảnh
  return (
    <>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Add more images"
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/10 text-muted-foreground transition-colors',
          isDragging
            ? 'border-primary bg-primary/5 text-primary'
            : 'hover:border-muted-foreground/50 hover:bg-muted/30 hover:text-foreground',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <Plus className="size-6 stroke-[1.75]" />
      </div>
      {sharedInput}
    </>
  );
}
