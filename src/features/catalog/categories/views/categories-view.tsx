import { useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

import { CategoryFormModal } from '@/features/catalog/categories/components/category-form-modal';
import { useCategories } from '@/features/catalog/categories/hooks/use-categories';
import type { CategoryFormValues } from '@/features/catalog/categories/schemas/category-schema';
import type { Category } from '@/features/catalog/categories/types';

import { PageContainer, PageHeader } from '@/widgets/page-layout/page-container';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ActionErrorAlert } from '@/components/feedback/action-error-alert';
import type { ApiErrorDetail, ApiErrorResponse } from '@/lib/api/api-types';
import { CategoriesTable } from '@/features/catalog/categories/components/categories-table';

type FormState = { status: 'closed' } | { status: 'create' } | { status: 'edit'; category: Category };
const EMPTY_CATEGORIES: Category[] = [];

function isApiErrorResponse(err: unknown): err is ApiErrorResponse {
  return typeof err === 'object' && err !== null && ('errors' in err || 'message' in err);
}

export function CategoriesView() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [formState, setFormState] = useState<FormState>({ status: 'closed' });
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [errorFields, setErrorFields] = useState<ApiErrorDetail[] | null>(null);

  const { query, saveMutation, deleteMutation } = useCategories(page, pageSize);

  const openEditModal = useCallback((category: Category) => {
    setErrorFields(null);
    setFormState({ status: 'edit', category });
  }, []);

  const closeFormModal = useCallback(() => {
    if (!saveMutation.isPending) {
      setFormState({ status: 'closed' });
      setErrorFields(null);
    }
  }, [saveMutation.isPending]);

  const openDeleteDialog = useCallback(
    (category: Category) => {
      deleteMutation.reset();
      setDeleteTarget(category);
    },
    [deleteMutation.reset],
  );

  const closeDeleteDialog = () => {
    if (!deleteMutation.isPending) {
      setDeleteTarget(null);
    }
  };

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setPage(1);
  }, []);

  const handleRetry = useCallback(() => {
    void query.refetch();
  }, [query.refetch]);

  async function handleSave(values: CategoryFormValues) {
    setErrorFields(null);
    const id = formState.status === 'edit' ? formState.category.id : undefined;

    try {
      await saveMutation.mutateAsync({ id, values });
      if (!id) setPage(1);
      setFormState({ status: 'closed' });
    } catch (err) {
      if (isApiErrorResponse(err)) {
        if (err.errors?.length) {
          setErrorFields(err.errors);
        } else {
          toast.error(err.message || 'Cannot save the category');
        }
      } else {
        toast.error('An unexpected error occurred. Please try again.');
      }
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      const isLastItemOnPage = (query.data?.items.length ?? 0) === 1;
      if (isLastItemOnPage && page > 1) {
        setPage((prev) => prev - 1);
      }
      setDeleteTarget(null);
    } catch {}
  }

  return (
    <PageContainer>
      <PageHeader
        section="Catalog"
        title="Categories"
        description="Manage catalog categories used to classify products. Deleting a category unassigns its products."
        action={
          <Button
            size="sm"
            onClick={() => {
              setErrorFields(null);
              setFormState({ status: 'create' });
            }}
          >
            <Plus aria-hidden="true" />
            New Category
          </Button>
        }
      />

      {formState.status !== 'closed' && (
        <CategoryFormModal
          open
          category={formState.status === 'edit' ? formState.category : null}
          isSaving={saveMutation.isPending}
          errorFields={errorFields}
          onOpenChange={(open) => !open && closeFormModal()}
          onSubmit={handleSave}
        />
      )}

      {deleteTarget !== null && (
        <Dialog
          open
          onOpenChange={(open) => !open && closeDeleteDialog()}
          title={`Delete “${deleteTarget.name}”?`}
          description="This action cannot be undone. Its products will no longer have this category assigned."
          className="max-w-md"
        >
          <div className="space-y-4">
            {deleteMutation.isError && <ActionErrorAlert message="Could not delete this category" />}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeDeleteDialog} disabled={deleteMutation.isPending}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDelete}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting…' : 'Delete category'}
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      <CategoriesTable
        categories={query.data?.items ?? EMPTY_CATEGORIES}
        page={page}
        pageSize={pageSize}
        total={query.data?.total ?? 0}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
        isLoading={query.isPending}
        isError={query.isError}
        error={query.error}
        onRetry={handleRetry}
        onEdit={openEditModal}
        onDelete={openDeleteDialog}
      />
    </PageContainer>
  );
}
