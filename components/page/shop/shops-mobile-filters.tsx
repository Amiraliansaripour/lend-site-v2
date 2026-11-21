'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { HomeCategory, ShopType } from './shop-types';

type ShopsMobileFiltersProps = {
  className?: string;
  categories?: HomeCategory[];
  isCategoriesLoading?: boolean;
  selectedType: ShopType;
  selectedCategories: string[];
  onTypeChange: (type: ShopType) => void;
  onCategoriesChange: (categories: string[]) => void;
};

export function ShopsMobileFilters({
  className,
  categories = [],
  isCategoriesLoading,
  selectedType,
  selectedCategories,
  onTypeChange,
  onCategoriesChange,
}: ShopsMobileFiltersProps) {
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);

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
    <div className={cn('flex gap-4 mb-6', className)}>
      <button
        type='button'
        onClick={() => setIsTypeOpen(true)}
        className='flex-1 bg-card text-card-foreground border border-border rounded-lg shadow-md py-3 px-4 text-center'
      >
        <span className='text-sm font-medium'>نوع فروشگاه</span>
      </button>

      <button
        type='button'
        onClick={() => setIsCategoryOpen(true)}
        className='flex-1 bg-card text-card-foreground border border-border rounded-lg shadow-md py-3 px-4 text-center'
      >
        <span className='text-sm font-medium'>
          دسته‌بندی
          {selectedCategories.length > 0 ? ` (${selectedCategories.length})` : ''}
        </span>
      </button>

      {isTypeOpen && (
        <div className='fixed inset-0 z-50 flex items-end'>
          <div className='absolute inset-0 bg-black/50' onClick={() => setIsTypeOpen(false)} />
          <div className='relative w-full bg-card text-card-foreground rounded-t-3xl p-6 border-t border-border'>
            <div className='flex items-center justify-between mb-4'>
              <h3 className='text-lg font-semibold text-foreground'>نوع فروشگاه</h3>
              <button
                type='button'
                onClick={() => setIsTypeOpen(false)}
                className='p-1 hover:bg-muted rounded-full'
              >
                <X className='w-5 h-5' />
              </button>
            </div>
            <div className='flex flex-col gap-3'>
              <label className='flex items-center justify-between cursor-pointer py-3 px-4 hover:bg-muted rounded-lg'>
                <span className='text-sm text-foreground'>آنلاین</span>
                <input
                  type='checkbox'
                  checked={onlineEnabled}
                  onChange={e => handleTypeChange(e.target.checked, physicalEnabled)}
                  className='w-4 h-4'
                />
              </label>
              <label className='flex items-center justify-between cursor-pointer py-3 px-4 hover:bg-muted rounded-lg'>
                <span className='text-sm text-foreground'>حضوری</span>
                <input
                  type='checkbox'
                  checked={physicalEnabled}
                  onChange={e => handleTypeChange(onlineEnabled, e.target.checked)}
                  className='w-4 h-4'
                />
              </label>
            </div>
            <Button onClick={() => setIsTypeOpen(false)} className='w-full mt-6'>
              اعمال فیلتر
            </Button>
          </div>
        </div>
      )}

      {isCategoryOpen && (
        <div className='fixed inset-0 z-50 flex items-end'>
          <div className='absolute inset-0 bg-black/50' onClick={() => setIsCategoryOpen(false)} />
          <div className='relative w-full bg-card text-card-foreground rounded-t-3xl p-6 max-h-[80vh] flex flex-col border-t border-border'>
            <div className='flex items-center justify-between mb-4'>
              <h3 className='text-lg font-semibold text-foreground'>دسته‌بندی</h3>
              <button
                type='button'
                onClick={() => setIsCategoryOpen(false)}
                className='p-1 hover:bg-muted rounded-full'
              >
                <X className='w-5 h-5' />
              </button>
            </div>
            <div className='flex flex-col gap-1 overflow-y-auto flex-1'>
              {isCategoriesLoading ? (
                <p className='text-sm text-muted-foreground py-4 text-center'>در حال بارگذاری...</p>
              ) : categories.length === 0 ? (
                <p className='text-sm text-muted-foreground py-4 text-center'>
                  دسته‌بندی‌ای یافت نشد
                </p>
              ) : (
                categories.map(category => (
                  <label
                    key={category.id}
                    className='flex items-center justify-between cursor-pointer py-3 px-4 hover:bg-muted rounded-lg gap-3'
                  >
                    <span className='text-sm text-right text-foreground'>{category.name}</span>
                    <input
                      type='checkbox'
                      checked={selectedCategories.includes(category.id)}
                      onChange={e => handleCategoryToggle(category.id, e.target.checked)}
                      className='w-4 h-4 shrink-0'
                    />
                  </label>
                ))
              )}
            </div>
            <Button onClick={() => setIsCategoryOpen(false)} className='w-full mt-6'>
              اعمال فیلتر
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
