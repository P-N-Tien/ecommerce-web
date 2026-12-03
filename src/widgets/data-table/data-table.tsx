import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DataTablePagination, type DataTablePaginationProps } from './data-table-pagination';

export type DataTableColumn<T> = {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  sortKey?: string;
  headerClassName?: string;
  cellClassName?: string;
};

export type DataTableSorting = {
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSortChange: (sortBy: string) => void;
};

type DataTableProps<T> = {
  data: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowId: (row: T) => string | number;
  scrollRegionLabel: string;
  tableClassName?: string;
  pagination?: DataTablePaginationProps;
  sorting?: DataTableSorting;
  maxHeight?: number;
};

export function DataTable<T>({
  data,
  columns,
  getRowId,
  scrollRegionLabel,
  tableClassName,
  pagination,
  sorting,
  maxHeight = 560,
}: DataTableProps<T>) {
  const location = useLocation();
  const hasRestoredRef = useRef(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollPositionKey = `data-table-scroll:${location.pathname}${location.search}:${scrollRegionLabel}`;
  const lastViewedKey = `data-table-last-row:${location.pathname}:${scrollRegionLabel}`;
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const handleRowClick = (row: T) => {
    try {
      sessionStorage.setItem(lastViewedKey, String(getRowId(row)));
    } catch {}
  };

  useEffect(() => {
    if (data.length === 0) return;

    try {
      const savedId = sessionStorage.getItem(lastViewedKey);
      if (savedId) {
        setHighlightedId(savedId);
        sessionStorage.removeItem(lastViewedKey);

        const timer = window.setTimeout(() => {
          setHighlightedId(null);
        }, 2000);

        return () => window.clearTimeout(timer);
      }
    } catch {}
  }, [data.length, lastViewedKey]);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          try {
            sessionStorage.setItem(
              scrollPositionKey,
              JSON.stringify({
                pageY: window.scrollY,
                tableY: scrollContainer?.scrollTop ?? 0,
              }),
            );
          } catch {}
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    scrollContainer?.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      scrollContainer?.removeEventListener('scroll', handleScroll);
    };
  }, [scrollPositionKey]);

  useLayoutEffect(() => {
    if (data.length === 0 || hasRestoredRef.current) return;

    try {
      const savedPosition = sessionStorage.getItem(scrollPositionKey);
      if (savedPosition) {
        const { pageY, tableY } = JSON.parse(savedPosition) as { pageY: number; tableY: number };
        window.scrollTo(0, pageY);
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = tableY;
        }
      }
    } catch {
    } finally {
      hasRestoredRef.current = true;
    }
  }, [data.length, scrollPositionKey]);

  return (
    <div className="min-w-0 max-w-full">
      <Table
        scrollRegionLabel={scrollRegionLabel}
        containerRef={scrollContainerRef}
        className={`w-full table-fixed md:min-w-[760px] ${tableClassName}`}
        containerClassName="min-w-0 max-w-full overflow-x-auto overflow-y-auto"
        containerStyle={{ maxHeight }}
      >
        <TableHeader className="sticky top-0 z-10 bg-muted text-xs uppercase tracking-wide">
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => {
              const sortKey = column.sortKey;
              const isActiveSort = sorting?.sortBy === sortKey;
              const headerLabel = typeof column.header === 'string' ? column.header : column.id;

              return (
                <TableHead key={column.id} className={column.headerClassName}>
                  {sortKey && sorting ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={`${isActiveSort ? 'font-bold text-black/70' : ''} -ml-3 uppercase tracking-wide`}
                      aria-label={`Sort by ${headerLabel}${
                        isActiveSort ? `, ${sorting.sortOrder === 'asc' ? 'ascending' : 'descending'}` : ''
                      }`}
                      onClick={() => sorting.onSortChange(sortKey)}
                    >
                      {column.header}
                      {!isActiveSort ? (
                        <ArrowUpDown aria-hidden="true" className="size-3.5" />
                      ) : sorting.sortOrder === 'asc' ? (
                        <ArrowUp aria-hidden="true" className="size-3.5 text-black" />
                      ) : (
                        <ArrowDown aria-hidden="true" className="size-3.5 text-black" />
                      )}
                    </Button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((row) => {
              const rowId = String(getRowId(row));
              const isHighlighted = highlightedId === rowId;

              return (
                <TableRow
                  key={getRowId(row)}
                  onClick={() => handleRowClick(row)}
                  className={`transition-colors duration-700 ${
                    isHighlighted ? 'bg-emerald-500/8 hover:bg-emerald-500/8' : ''
                  }`}
                >
                  {columns.map((column) => (
                    <TableCell key={column.id} className={column.cellClassName}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                No records found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {pagination ? <DataTablePagination {...pagination} /> : null}
    </div>
  );
}
