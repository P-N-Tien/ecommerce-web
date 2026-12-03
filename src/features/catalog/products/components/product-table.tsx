import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable } from '@/widgets/data-table';
import type { DataTableColumn } from '@/widgets/data-table';
import type { Category } from '@/features/catalog/categories/types';
import type { Product } from '@/features/catalog/products/types';
import { formatDate } from '@/lib/format';
import type { ProductListFilters } from '@/features/catalog/products/types';
import { MoreHorizontal, Pencil, Tag, Trash2 } from 'lucide-react';
import { memo, useMemo } from 'react';

type ProductTableProps = {
  products: Product[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  sortBy: ProductListFilters['sortBy'];
  sortOrder: ProductListFilters['sortOrder'];
  onSortChange: (sortBy: 'name' | 'createdAt' | 'price') => void;
  categories: Category[];
  canManage?: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleActive: (product: Product) => void;
};

function ProductTableComponent({
  products,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  sortBy,
  sortOrder,
  onSortChange,
  categories,
  canManage = false,
  onEdit,
  onDelete,
  onToggleActive,
}: ProductTableProps) {
  const columns: DataTableColumn<Product>[] = useMemo(
    () => [
      {
        id: 'product',
        header: 'Product',
        sortKey: 'name',
        cell: (product) => (
          <div className="flex items-center gap-3">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt="" className="size-10 shrink-0 rounded-md border object-cover" />
            ) : (
              <span className="shrink-0 rounded-md bg-primary/10 p-2 text-primary">
                <Tag className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium" title={product.name}>
                {product.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">{product.slug}</p>
            </div>
          </div>
        ),
        headerClassName: 'w-[50%] px-3 md:w-[35%] md:px-5',
        cellClassName: 'max-w-0 px-3 md:px-5',
      },
      {
        id: 'sku',
        header: 'Sku',
        cell: (product) => <p className="truncate text-xs text-muted-foreground">{product.sku}</p>,
        headerClassName: 'hidden px-5 md:table-cell md:w-[20%]',
        cellClassName: 'hidden px-5 md:table-cell',
      },
      {
        id: 'price',
        header: 'Price',
        cell: (product) =>
          new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: product.currency,
          }).format(product.price),
        sortKey: 'price',
        headerClassName: 'w-[25%] whitespace-nowrap px-2 text-right md:w-[10%] md:px-5',
        cellClassName: 'whitespace-nowrap px-2 text-right md:px-5',
      },
      {
        id: 'category',
        header: 'Category',
        cell: (product) => (
          <p className="truncate">
            {product.category?.name ??
              product.categoryName ??
              categories.find((category) => String(category.id) === String(product.categoryId))?.name ??
              '—'}
          </p>
        ),
        headerClassName: 'hidden px-5 md:table-cell md:w-[16%]',
        cellClassName: 'hidden px-5 text-muted-foreground md:table-cell',
      },
      {
        id: 'status',
        header: 'Status',
        cell: (product) => (
          <div className="flex justify-center">
            <Switch
              checked={product.isActive}
              disabled={!canManage}
              label={`${product.isActive ? 'Activate' : 'Deactivate'}`}
              onCheckedChange={() => onToggleActive(product)}
            />
          </div>
        ),
        headerClassName: 'hidden md:table-cell w-[1%] whitespace-nowrap px-2 text-center md:w-[9%] md:px-5',
        cellClassName: 'hidden md:table-cell px-2 text-center md:px-5',
      },
      {
        id: 'createAt',
        header: 'Created At',
        cell: (product) => formatDate(product.createdAt),
        sortKey: 'createdAt',
        headerClassName: 'hidden whitespace-nowrap px-5 md:table-cell md:w-[5%]',
        cellClassName: 'hidden whitespace-nowrap px-5 text-muted-foreground md:table-cell',
      },
      ...(canManage
        ? [
            {
              id: 'actions',
              header: 'Actions',
              cell: (product: Product) => (
                <div className="flex justify-end">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon" variant="ghost" aria-label={`Actions for ${product.name}`}>
                        <MoreHorizontal aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => onEdit(product)}>
                        <Pencil aria-hidden="true" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => onDelete(product)}>
                        <Trash2 aria-hidden="true" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ),
              headerClassName: 'w-[25%] whitespace-nowrap px-2 text-right md:w-[20%] md:px-5',
              cellClassName: 'px-2 md:px-5',
            } satisfies DataTableColumn<Product>,
          ]
        : []),
    ],
    [categories, canManage, onToggleActive, onEdit, onDelete],
  );

  return (
    <DataTable
      data={products}
      columns={columns}
      getRowId={(product) => product.id}
      scrollRegionLabel="Products"
      pagination={{ page, pageSize, total, onPageChange, onPageSizeChange }}
      sorting={{ sortBy, sortOrder, onSortChange: (key) => onSortChange(key as 'name' | 'createdAt' | 'price') }}
    />
  );
}

export const ProductsTable = memo(ProductTableComponent);
