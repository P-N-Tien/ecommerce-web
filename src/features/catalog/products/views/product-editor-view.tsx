import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useCategories } from '@/features/catalog/categories/hooks/use-categories';
import { ProductForm } from '@/features/catalog/products/components/product-form';
import { useProduct, useProductMutations } from '@/features/catalog/products/hooks/use-product-mutations';
import { getInventory } from '@/features/inventory/api/inventory-api';
import type { ProductInput } from '@/features/catalog/products/types';
import { getApiFieldErrors, getErrorMessage, type ApiFieldError } from '@/lib/api/parse-api-error';
import { PageContainer, PageHeader } from '@/widgets/page-layout/page-container';

export function ProductEditorView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const returnToProducts = (location.state as { returnToProducts?: boolean } | null)?.returnToProducts === true;
  const productsPath = `/products${location.search}`;
  const mode = id ? 'edit' : 'create';
  const { query: categoriesQuery } = useCategories(1, 100);
  const productQuery = useProduct(id);
  const inventoryQuery = useQuery({
    queryKey: ['inventory', 'items'],
    queryFn: getInventory,
    enabled: Boolean(id),
  });
  const { saveMutation } = useProductMutations();
  const [serverFieldErrors, setServerFieldErrors] = useState<ApiFieldError[]>([]);
  const product = productQuery.data;
  const categories = categoriesQuery.data?.items ?? [];
  const inventory = inventoryQuery.data?.find((item) => String(item.productId) === id);
  const goBackToProducts = () => {
    if (returnToProducts) {
      navigate(-1);
      return;
    }

    navigate(productsPath);
  };
  const title = mode === 'edit' ? 'Edit product' : 'Add product';

  const backButton = (
    <Button type="button" variant="outline" onClick={goBackToProducts}>
      Back to products
    </Button>
  );

  async function save(values: ProductInput) {
    setServerFieldErrors([]);
    try {
      const savedProduct = await saveMutation.mutateAsync({ id: product?.id, values });
      if (mode === 'create') {
        navigate(`/products/${encodeURIComponent(String(savedProduct.id))}/edit${location.search}`, {
          replace: true,
          state: location.state,
        });
      }
    } catch (error) {
      setServerFieldErrors(getApiFieldErrors(error));
    }
  }

  if ((id && productQuery.isPending) || categoriesQuery.isPending) {
    return (
      <PageContainer>
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <PageHeader section="Catalog" title={title} action={backButton} />
          <p className="rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">
            Loading product form…
          </p>
        </div>
      </PageContainer>
    );
  }

  if (categoriesQuery.isError || (id && (productQuery.isError || !product))) {
    const error = categoriesQuery.error ?? productQuery.error;
    return (
      <PageContainer>
        <div className="mx-auto w-full max-w-6xl space-y-4">
          <PageHeader section="Catalog" title={title} action={backButton} />
          <Alert variant="destructive">
            <AlertTitle>Could not load product form</AlertTitle>
            <AlertDescription>
              {error ? getErrorMessage(error, 'Could not load product details.') : 'Product not found.'}
            </AlertDescription>
          </Alert>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mx-auto w-full max-w-4xl space-y-3">
        <PageHeader
          section={
            <Button
              title="Back to products"
              type="button"
              size="sm"
              variant="ghost"
              className="px-0 hover:bg-transparent"
              aria-label="Back to products"
              onClick={goBackToProducts}
            >
              <ChevronLeft aria-hidden="true" className="size-4" /> Products
            </Button>
          }
          title={title}
          action={
            <>
              <Button size="sm" type="submit" form="product-editor-form" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create product'}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="border border-border hover:bg-accent/50"
                onClick={goBackToProducts}
                disabled={saveMutation.isPending}
              >
                Cancel
              </Button>
            </>
          }
        />
        <ProductForm
          key={product?.id ?? 'new-product'}
          product={product}
          categories={categories}
          inventory={inventory}
          isSaving={saveMutation.isPending}
          serverFieldErrors={serverFieldErrors}
          errorMessage={
            saveMutation.error && serverFieldErrors.length === 0
              ? getErrorMessage(saveMutation.error, 'Could not save product.')
              : null
          }
          onManageStock={() => navigate('/inventory')}
          onSubmit={save}
        />
      </div>
    </PageContainer>
  );
}
