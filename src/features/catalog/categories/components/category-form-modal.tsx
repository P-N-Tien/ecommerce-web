import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { categorySchema, type CategoryFormValues } from '@/features/catalog/categories/schemas/category-schema';
import type { Category } from '@/features/catalog/categories/types';
import type { ApiErrorDetail } from '@/lib/api/api-types';

type CategoryFormModalProps = {
  open: boolean;
  category: Category | null;
  isSaving: boolean;
  errorFields: ApiErrorDetail[] | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
};

export function CategoryFormModal({
  open,
  category,
  isSaving,
  errorFields,
  onOpenChange,
  onSubmit,
}: CategoryFormModalProps) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', description: '', slug: '' },
  });

  useEffect(() => {
    if (errorFields) {
      for (const error of errorFields) {
        form.setError(error.field as 'name' | 'slug' | 'description', { message: error.message });
      }
    }
  }, [errorFields, form]);

  useEffect(() => {
    if (open) {
      form.setValue('name', category?.name ?? '');
      form.setValue('slug', category?.slug ?? '');
      form.setValue('description', category?.description ?? '');
    }
  }, [category, form, open]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSaving) return;
    onOpenChange(nextOpen);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={category ? 'Edit category' : 'New category'}
      description={category ? 'Update the category details.' : 'Add a category to organize your catalog.'}
    >
      <Form {...form}>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => onSubmit(values).catch(() => undefined))}
          noValidate
        >
          <FormField
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input {...field} maxLength={100} placeholder="For example, Iphone 14 Pro max" disabled={isSaving} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug</FormLabel>
                <FormControl>
                  <Input {...field} maxLength={100} placeholder="/iphone-14-pro-max" disabled={isSaving} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Description <span className="font-normal text-muted-foreground">(optional)</span>
                </FormLabel>
                <FormControl>
                  <textarea
                    {...field}
                    rows={4}
                    maxLength={500}
                    placeholder="Describe the products in this category"
                    disabled={isSaving}
                    className="flex w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button size="sm" type="submit" disabled={isSaving}>
              {isSaving ? 'Saving…' : category ? 'Save changes' : 'Create'}
            </Button>
          </div>
        </form>
      </Form>
    </Dialog>
  );
}
