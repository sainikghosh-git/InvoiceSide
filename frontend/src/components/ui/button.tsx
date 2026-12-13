import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:pointer-events-none disabled:opacity-50 active:translate-y-px',
  {
    variants: {
      variant: {
        default: 'bg-primary text-white hover:bg-blue-700',
        lime: 'bg-lime text-black hover:bg-white',
        outline: 'border border-line bg-panel text-foreground hover:bg-surface',
        danger: 'bg-red-700 text-white hover:bg-red-800',
        ghost: 'hover:bg-surface',
      },
      size: {
        default: 'px-4 min-h-11 text-sm',
        small: 'px-3 min-h-9 text-sm',
        large: 'px-6 min-h-13 text-base',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);
export function Button({
  className,
  variant,
  size,
  type = 'button',
  ...props
}: ComponentProps<'button'> & VariantProps<typeof buttonVariants>) {
  return (
    <button
      data-slot="button"
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
