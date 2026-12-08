import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils/utils';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/use-debounce';

type SearchInputProps = React.ComponentProps<typeof Input> & {
  onDebouncedChange?: (value: string) => void;
  debounceDelay?: number;
};

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, onDebouncedChange, debounceDelay = 400, value, defaultValue, onChange, ...props }, ref) => {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState<string>(typeof defaultValue === 'string' ? defaultValue : '');

    const currentValue = isControlled ? String(value) : internalValue;
    const debouncedValue = useDebounce(currentValue, debounceDelay);

    const isInitialRender = useRef(true);
    const onDebouncedChangeRef = useRef(onDebouncedChange);
    onDebouncedChangeRef.current = onDebouncedChange;

    useEffect(() => {
      if (isInitialRender.current) {
        isInitialRender.current = false;
        return;
      }

      onDebouncedChangeRef.current?.(debouncedValue);
    }, [debouncedValue]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setInternalValue(e.target.value);
      }
      onChange?.(e);
    };

    return (
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input ref={ref} className={cn('pl-9', className)} value={currentValue} onChange={handleChange} {...props} />
      </div>
    );
  },
);

SearchInput.displayName = 'SearchInput';
