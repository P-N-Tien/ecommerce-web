import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCategories } from '@/features/catalog/categories/hooks/use-categories';
import type { Category } from '@/features/catalog/categories/types';
import { useProductMutations, useProducts } from '@/features/catalog/products/hooks/use-product-mutations';
import { ProductDeleteDialog } from '@/features/catalog/products/components/product-delete-dialog';
import { ProductsTable } from '@/features/catalog/products/components/product-table';
import { ProductFilter } from '@/features/catalog/products/components/product-filter';
import type { Product, ProductListFilters } from '@/features/catalog/products/types';
import { PageContainer, PageHeader } from '@/widgets/page-layout/page-container';
import { useAuth } from '@/app/providers/auth-context';
import {
  productListFiltersFromSearchParams,
  productListFiltersToSearchParams,
} from '@/features/catalog/products/lib/product-list-filters';

const MAX_CATEGORIES_LIMIT = 100;
const EMPTY_PRODUCTS: Product[] = [];
const EMPTY_CATEGORIES: Category[] = [];

function getNextSortOrder(
  currentSortBy: ProductListFilters['sortBy'],
  currentSortOrder: ProductListFilters['sortOrder'],
  nextSortBy: 'name' | 'createdAt' | 'price',
): 'asc' | 'desc' {
  if (currentSortBy === nextSortBy) {
    return currentSortOrder === 'asc' ? 'desc' : 'asc';
  }
  return nextSortBy === 'createdAt' ? 'desc' : 'asc';
}

export function ProductsView() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { activeMutation } = useProductMutations();
  const canManage = hasPermission('manage_products');

  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => productListFiltersFromSearchParams(searchParams), [searchParams]);

  const productsQuery = useProducts(filters.page, filters.limit, filters);
  const { query: categoriesQuery } = useCategories(1, MAX_CATEGORIES_LIMIT);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  const products = productsQuery?.data?.items ?? EMPTY_PRODUCTS;
  const total = productsQuery?.data?.total ?? 0;
  const categories = categoriesQuery.data?.items ?? EMPTY_CATEGORIES;

  const handleApplyFilters = useCallback(
    (nextFilters: Partial<ProductListFilters>) => {
      setSearchParams(productListFiltersToSearchParams({ ...filters, ...nextFilters, page: 1 }));
    },
    [filters, setSearchParams],
  );

  const handleClearFilters = useCallback(() => {
    setSearchParams(
      productListFiltersToSearchParams({
        page: 1,
        limit: filters.limit,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      }),
    );
  }, [filters.limit, filters.sortBy, filters.sortOrder, setSearchParams]);

  const handlePageChange = useCallback(
    (nextPage: number) => {
      setSearchParams(productListFiltersToSearchParams({ ...filters, page: nextPage }));
    },
    [filters, setSearchParams],
  );

  const handlePageSizeChange = useCallback(
    (limit: number) => {
      setSearchParams(productListFiltersToSearchParams({ ...filters, limit, page: 1 }));
    },
    [filters, setSearchParams],
  );

  const handleSortChange = useCallback(
    (sortBy: 'name' | 'createdAt' | 'price') => {
      const sortOrder = getNextSortOrder(filters.sortBy, filters.sortOrder, sortBy);
      setSearchParams(productListFiltersToSearchParams({ ...filters, page: 1, sortBy, sortOrder }));
    },
    [filters, setSearchParams],
  );

  const handleEdit = useCallback(
    (product: Product) => {
      const query = searchParams.toString();
      navigate(`/products/${encodeURIComponent(String(product.id))}/edit${query ? `?${query}` : ''}`, {
        state: { returnToProducts: true },
      });
    },
    [navigate, searchParams],
  );

  const handleToggleActive = useCallback(
    (product: Product) => {
      activeMutation.mutate({ id: product.id, active: !product.isActive });
    },
    [activeMutation],
  );

  const handleDeleteOpenChange = useCallback((open: boolean) => {
    if (!open) setDeleteProduct(null);
  }, []);

  return (
    <PageContainer>
      <PageHeader
        title="Products"
        action={
          canManage && (
            <Button
              size="sm"
              className="font-bold"
              onClick={() => {
                const query = searchParams.toString();
                navigate(`/products/new${query ? `?${query}` : ''}`, { state: { returnToProducts: true } });
              }}
            >
              Add Product
            </Button>
          )
        }
      />

      {deleteProduct && <ProductDeleteDialog product={deleteProduct} onOpenChange={handleDeleteOpenChange} />}

      <ProductFilter
        categories={categories}
        filters={filters}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <Card>
        <CardContent className="p-0">
          <ProductsTable
            products={products}
            page={filters.page}
            pageSize={filters.limit}
            total={total}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            sortBy={filters.sortBy}
            sortOrder={filters.sortOrder}
            onSortChange={handleSortChange}
            categories={categories}
            canManage={canManage}
            onEdit={handleEdit}
            onDelete={setDeleteProduct}
            onToggleActive={handleToggleActive}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
