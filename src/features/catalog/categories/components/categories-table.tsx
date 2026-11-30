import { memo, useMemo } from 'react';
import { MoreHorizontal, Pencil, Tag, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { QueryLoading, QueryStateAlert } from '@/components/feedback/query-state';
import { DataTable } from '@/widgets/data-table';
import type { DataTableColumn } from '@/widgets/data-table';
import type { Category } from '@/features/catalog/categories/types';

type CategoriesTableProps = {
  categories: Category[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
};

export const CategoriesTable = memo(function CategoriesTable({
  categories,
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  isLoading,
  isError,
  error,
  onRetry,
  onEdit,
  onDelete,
}: CategoriesTableProps) {
  const columns = useMemo<DataTableColumn<Category>[]>(
    () => [
      {
        id: 'category',
        header: 'Category',
        cell: (category) => (
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-primary/10 p-2 text-primary">
              <Tag className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="font-medium">{category.name}</p>
          </div>
        ),
        headerClassName: 'px-5',
        cellClassName: 'px-5 py-4',
      },
      {
        id: 'slug',
        header: 'Slug',
        cell: (category) => category.slug || '—',
        headerClassName: 'px-5',
        cellClassName: 'max-w-md px-5 py-4 text-muted-foreground',
      },
      {
        id: 'description',
        header: 'Description',
        cell: (category) => category.description || '—',
        headerClassName: 'px-5',
        cellClassName: 'max-w-md px-5 py-4 text-muted-foreground line-clamp-2',
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: (category) => (
          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={`Actions for ${category.name}`}>
                  <MoreHorizontal aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => onEdit(category)}>
                  <Pencil aria-hidden="true" /> Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => onDelete(category)}>
                  <Trash2 aria-hidden="true" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        headerClassName: 'px-5 text-right',
        cellClassName: 'px-5 py-4',
      },
    ],
    [onEdit, onDelete],
  );

  return (
    <Card>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-8 text-center">
            <QueryLoading>Loading categories…</QueryLoading>
          </div>
        ) : isError ? (
          <div className="p-5">
            <QueryStateAlert isError hasData={false} error={error} onRetry={onRetry} resource="categories" />
          </div>
        ) : (
          <DataTable
            data={categories}
            columns={columns}
            getRowId={(category) => category.id}
            scrollRegionLabel="Categories"
            tableClassName="min-w-[600px]"
            pagination={{
              page,
              pageSize,
              total,
              onPageChange,
              onPageSizeChange,
            }}
            emptyState={
              <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                <p className="text-sm font-medium text-foreground">No categories yet</p>
                <p className="text-xs text-muted-foreground">
                  Create your first category to start organizing products.
                </p>
              </div>
            }
          />
        )}
      </CardContent>
    </Card>
  );
});
