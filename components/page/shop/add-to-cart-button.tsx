'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBasket } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSetCartContext } from '@/hooks/use-cart-context';
import { useAddBasketItem } from '@/mutations/basket';
import { BasketType, type BasketTypeValue } from '@/types/basket';
import { isAuthenticated } from '@/lib/auth/client';

type AddToCartButtonProps = {
  productId: string;
  merchantId: string;
  merchantName?: string | null;
  disabled?: boolean;
};

export function AddToCartButton({
  productId,
  merchantId,
  merchantName,
  disabled,
}: AddToCartButtonProps) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<BasketTypeValue>(BasketType.Cash);
  const [quantity, setQuantity] = useState('1');
  const addItem = useAddBasketItem();
  const setCartContext = useSetCartContext();

  const handleConfirm = async () => {
    if (!isAuthenticated()) {
      window.location.href = '/login';
      return;
    }

    const qty = Math.max(1, Number(quantity) || 1);

    await addItem.mutateAsync({
      merchantId,
      productId,
      quantity: qty,
      note: '',
      type,
    });

    setCartContext({ merchantId, merchantName, type });
    setOpen(false);
  };

  return (
    <>
      <Button
        type='button'
        size='sm'
        className='w-full'
        disabled={disabled}
        onClick={e => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        <ShoppingBasket className='size-3.5 ml-1' />
        افزودن به سبد
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='sm:max-w-md' onClick={e => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>افزودن به سبد خرید</DialogTitle>
            <DialogDescription>
              نوع سبد و تعداد را مشخص کنید. سبد نقدی و اعتباری جداگانه نگهداری می‌شوند.
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-4 py-2'>
            <div className='space-y-2'>
              <Label>نوع سبد</Label>
              <Select value={type} onValueChange={value => setType(value as BasketTypeValue)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={BasketType.Cash}>نقدی</SelectItem>
                  <SelectItem value={BasketType.Credit}>اعتباری</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='cart-qty'>تعداد</Label>
              <input
                id='cart-qty'
                type='number'
                min={1}
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                className='flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs'
              />
            </div>
          </div>

          <DialogFooter className='gap-2 sm:gap-0'>
            <Button type='button' variant='outline' asChild>
              <Link href={`/cart?merchantId=${merchantId}&type=${type}`}>مشاهده سبد</Link>
            </Button>
            <Button type='button' onClick={handleConfirm} disabled={addItem.isPending}>
              {addItem.isPending ? 'در حال افزودن...' : 'افزودن'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
