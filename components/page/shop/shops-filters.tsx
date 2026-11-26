'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { HomeCategory, ShopType } from './shop-types';

type ShopsFiltersProps = {
  className?: string;
  categories?: HomeCategory[];
  isCategoriesLoading?: boolean;
  selectedType: ShopType;
  selectedCategories: string[];
  onTypeChange: (type: ShopType) => void;
  onCategoriesChange: (categories: string[]) => void;
};

export function ShopsFilters({
  className,
  categories = [],
  isCategoriesLoading,
  selectedType,
  selectedCategories,
  onTypeChange,
  onCategoriesChange,
}: ShopsFiltersProps) {
  const [typeIsOpen, setTypeIsOpen] = useState(true);
  const [categoryIsOpen, setCategoryIsOpen] = useState(true);

  const onlineEnabled = selectedType === '0' || selectedType === '2';
  const physicalEnabled = selectedType === '1' || selectedType === '2';

  const handleTypeChange = (online: boolean, physical: boolean) => {
    let newType: ShopType;
    if (online && physical) {
      newType = '2';
    } else if (online) {
      newType = '0';
    } else if (physical) {
      newType = '1';
    } else {
      newType = '3';
    }
    onTypeChange(newType);
  };

  const handleCategoryToggle = (categoryId: string, checked: boolean) => {
    const next = checked
      ? [...selectedCategories, categoryId]
      : selectedCategories.filter(id => id !== categoryId);
    onCategoriesChange(next);
  };

  return (
    <aside className={cn('w-full min-w-54 mb-20', className)}>
      <div className='rounded-2xl border border-border min-w-54 bg-transparent p-6'>
        <div className='pb-4'>
          <button
            type='button'
            onClick={() => setTypeIsOpen(v => !v)}
            aria-expanded={typeIsOpen}
            className='w-full flex items-center justify-between text-right text-foreground text-base font-normal mb-2 border-b border-border pb-1.5 px-0'
          >
            <span className='leading-none'>نوع فروشگاه</span>
            <ChevronDown
              className={cn(
                'inline-block transition-transform duration-150 text-muted-foreground',
                typeIsOpen && 'rotate-180',
              )}
              aria-hidden='true'
            />
          </button>

          {typeIsOpen && (
            <div className='bg-card text-card-foreground rounded-lg shadow-sm border border-border pr-5 py-4 pl-4'>
              <div className='flex flex-col gap-3'>
                <label className='flex items-center justify-between cursor-pointer'>
                  <span className='text-sm text-foreground'>آنلاین</span>
                  <input
                    type='checkbox'
                    checked={onlineEnabled}
                    onChange={e => handleTypeChange(e.target.checked, physicalEnabled)}
                    className='w-4 h-4'
                  />
                </label>
                <label className='flex items-center justify-between cursor-pointer'>
                  <span className='text-sm text-foreground'>حضوری</span>
                  <input
                    type='checkbox'
                    checked={physicalEnabled}
                    onChange={e => handleTypeChange(onlineEnabled, e.target.checked)}
                    className='w-4 h-4'
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        <div className='pb-4'>
          <button
            type='button'
            onClick={() => setCategoryIsOpen(v => !v)}
            aria-expanded={categoryIsOpen}
            className='w-full flex items-center justify-between text-right text-foreground text-base font-normal mb-2 border-b border-border pb-1.5 px-0'
          >
            <span className='leading-none'>دسته‌بندی</span>
            <ChevronDown
              className={cn(
                'inline-block transition-transform duration-150 text-muted-foreground',
                categoryIsOpen && 'rotate-180',
              )}
              aria-hidden='true'
            />
          </button>

          {categoryIsOpen && (
            <div className='bg-card text-card-foreground rounded-lg shadow-sm border border-border pr-5 py-4 pl-4'>
              {isCategoriesLoading ? (
                <p className='text-sm text-muted-foreground'>در حال بارگذاری...</p>
              ) : categories.length === 0 ? (
                <p className='text-sm text-muted-foreground'>دسته‌بندی‌ای یافت نشد</p>
              ) : (
                <div className='flex flex-col gap-3 max-h-72 overflow-y-auto'>
                  {categories.map(category => (
                    <label
                      key={category.id}
                      className='flex items-center justify-between cursor-pointer gap-3'
                    >
                      <span className='text-sm text-right'>{category.name}</span>
                      <input
                        type='checkbox'
                        checked={selectedCategories.includes(category.id)}
                        onChange={e => handleCategoryToggle(category.id, e.target.checked)}
                        className='w-4 h-4 shrink-0'
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
