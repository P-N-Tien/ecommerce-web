import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { SearchInput } from '@/components/ui/search-input';
import type { Category } from '@/features/catalog/categories/types';
import type { ProductFilters } from '@/features/catalog/products/types';
import { Label } from '@/components/ui/label';

type ProductFilterProps = {
  categories: Category[];
  filters: ProductFilters;
  onApply: (filters: ProductFilters) => void;
  onClear: () => void;
};

type FilterValues = {
  search: string;
  categoryId: string;
  status: string;
  minPrice: string;
  maxPrice: string;
};

const EMPTY_VALUES: FilterValues = {
  search: '',
  categoryId: '',
  status: '',
  minPrice: '',
  maxPrice: '',
};

function toFilterValues(filters: ProductFilters): FilterValues {
  return {
    search: filters.search ?? '',
    categoryId: filters.categoryId ?? '',
    status: filters.isActive === undefined ? '' : filters.isActive ? 'active' : 'inactive',
    minPrice: filters.minPrice === undefined ? '' : String(filters.minPrice),
    maxPrice: filters.maxPrice === undefined ? '' : String(filters.maxPrice),
  };
}

function toProductFilters(values: FilterValues): ProductFilters {
  return {
    search: values.search.trim() || undefined,
    categoryId: values.categoryId || undefined,
    isActive: values.status ? values.status === 'active' : undefined,
    minPrice: values.minPrice !== '' ? Number(values.minPrice) : undefined,
    maxPrice: values.maxPrice !== '' ? Number(values.maxPrice) : undefined,
  };
}

export function ProductFilter({ categories, filters, onApply, onClear }: ProductFilterProps) {
  const appliedValues = useMemo(() => toFilterValues(filters), [filters]);

  const [draftValues, setDraftValues] = useState<FilterValues>(appliedValues);

  const hasSecondaryFilters = Boolean(
    filters.minPrice !== undefined || filters.maxPrice !== undefined || filters.categoryId,
  );
  const [isOpenFilter, setIsOpenFilter] = useState<boolean>(hasSecondaryFilters);

  useEffect(() => {
    setDraftValues(appliedValues);
  }, [appliedValues]);

  const activeFilters = useMemo(() => {
    const list: { key: 'search' | 'min' | 'max' | 'status' | 'category'; label: string }[] = [];

    if (appliedValues.search.trim()) {
      list.push({ key: 'search', label: `Search: ${appliedValues.search.trim()}` });
    }
    if (appliedValues.minPrice) {
      list.push({ key: 'min', label: `Min: ${appliedValues.minPrice}` });
    }
    if (appliedValues.maxPrice) {
      list.push({ key: 'max', label: `Max: ${appliedValues.maxPrice}` });
    }
    if (appliedValues.status) {
      list.push({
        key: 'status',
        label: `Status: ${appliedValues.status === 'active' ? 'Active' : 'Inactive'}`,
      });
    }
    if (appliedValues.categoryId) {
      const categoryName =
        categories.find((c) => String(c.id) === appliedValues.categoryId)?.name ?? appliedValues.categoryId;
      list.push({ key: 'category', label: `Category: ${categoryName}` });
    }

    return list;
  }, [appliedValues, categories]);

  const selectedFilterCount = [
    appliedValues.status,
    appliedValues.categoryId,
    appliedValues.minPrice,
    appliedValues.maxPrice,
  ].filter(Boolean).length;

  function applyChanges(nextValues: FilterValues) {
    setDraftValues(nextValues);
    onApply(toProductFilters(nextValues));
  }

  function removeActiveFilter(key: 'search' | 'min' | 'max' | 'status' | 'category') {
    const nextValues = { ...appliedValues };
    if (key === 'search') nextValues.search = '';
    if (key === 'min') nextValues.minPrice = '';
    if (key === 'max') nextValues.maxPrice = '';
    if (key === 'status') nextValues.status = '';
    if (key === 'category') nextValues.categoryId = '';

    applyChanges(nextValues);
  }

  function clearFilters() {
    setDraftValues(EMPTY_VALUES);
    setIsOpenFilter(false);
    onClear();
  }

  return (
    <>
      <div className="w-full flex flex-col sm:flex-row gap-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            applyChanges(draftValues);
          }}
          className="w-full min-w-0 sm:w-auto sm:max-w-md sm:min-w-[28rem]"
        >
          <SearchInput
            aria-label="Search products"
            placeholder="Search name, SKU, or description..."
            className="focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
            value={draftValues.search}
            onChange={(event) => {
              const value = event.target.value;
              setDraftValues((prev) => ({ ...prev, search: value }));
            }}
            onDebouncedChange={(search) => {
              if (search.trim() !== appliedValues.search.trim()) {
                applyChanges({ ...draftValues, search });
              }
            }}
          />
        </form>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" size="sm" variant="outline" className="min-w-28 justify-between">
                {draftValues.status === 'active'
                  ? 'Active'
                  : draftValues.status === 'inactive'
                  ? 'Inactive'
                  : 'All statuses'}
                <ChevronDown aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-36">
              {[
                { value: '', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ].map((option) => (
                <DropdownMenuItem
                  key={option.value || 'all'}
                  onSelect={() => {
                    const nextValues = { ...draftValues, status: option.value };
                    applyChanges(nextValues);
                  }}
                >
                  {option.label}
                  {draftValues.status === option.value ? <Check aria-hidden="true" className="ml-auto size-4" /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            type="button"
            size="sm"
            variant={isOpenFilter ? 'secondary' : 'outline'}
            aria-expanded={isOpenFilter}
            aria-controls="product-advanced-filters"
            onClick={() => setIsOpenFilter(!isOpenFilter)}
          >
            <SlidersHorizontal aria-hidden="true" />
            Filter
            {selectedFilterCount > 0 ? (
              <span className="flex size-4 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                {selectedFilterCount}
              </span>
            ) : null}
          </Button>
        </div>

        {activeFilters.length > 0 && (
          <Button size="sm" type="button" variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {isOpenFilter ? (
        <div id="product-advanced-filters" className="rounded-lg border bg-card p-4 shadow-sm">
          <div className="flex flex-wrap items-end gap-2">
            <div className="space-y-2">
              <Label htmlFor="products-min-price" className="text-xs text-muted-foreground">
                Min price
              </Label>
              <Input
                id="products-min-price"
                aria-label="Minimum price"
                type="number"
                min="0"
                step="0.01"
                placeholder="Min price"
                value={draftValues.minPrice}
                className="h-8 w-max-32 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                onChange={(event) => setDraftValues({ ...draftValues, minPrice: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs">
                <Label htmlFor="products-max-price" className="text-xs text-muted-foreground">
                  Max price
                </Label>
                <Input
                  id="products-max-price"
                  aria-label="Max price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Max price"
                  value={draftValues.maxPrice}
                  className="h-8 w-max-32 focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                  onChange={(event) => setDraftValues({ ...draftValues, maxPrice: event.target.value })}
                />
              </label>
            </div>

            <div className="flex gap-0.5 flex-col">
              <Label htmlFor="products-max-price" className="text-xs text-muted-foreground">
                Categories
              </Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="text-xs text-muted-foreground h-8 w-max-32 justify-between font-normal"
                  >
                    {categories.find((category) => String(category.id) === draftValues.categoryId)?.name ??
                      'All categories'}
                    <ChevronDown aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[var(--radix-dropdown-menu-trigger-width)]">
                  <DropdownMenuItem onSelect={() => setDraftValues({ ...draftValues, categoryId: '' })}>
                    All categories
                    {!draftValues.categoryId ? <Check aria-hidden="true" className="ml-auto size-4" /> : null}
                  </DropdownMenuItem>
                  {categories.map((category) => {
                    const categoryId = String(category.id);
                    return (
                      <DropdownMenuItem
                        key={category.id}
                        onSelect={() => setDraftValues({ ...draftValues, categoryId })}
                      >
                        {category.name}
                        {draftValues.categoryId === categoryId ? (
                          <Check aria-hidden="true" className="ml-auto size-4" />
                        ) : null}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="flex items-end">
              <Button type="button" className="h-8 w-max-32 sm:w-auto" onClick={() => applyChanges(draftValues)}>
                Apply
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {activeFilters.length > 0 ? (
        <div aria-label="Active filters" className="flex flex-wrap items-center gap-2 p-3">
          <span className="mr-1 text-sm text-muted-foreground">Active: </span>
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => removeActiveFilter(filter.key)}
              aria-label={`Remove ${filter.label} filter`}
              className="inline-flex h-7 items-center gap-1.5 rounded-4xl border bg-primary text-white px-2 text-xs hover:bg-primary/90"
            >
              {filter.label}
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
