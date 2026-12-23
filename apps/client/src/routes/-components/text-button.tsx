import { cn } from '@/lib/utils'

const TEXT = 'pointer-events-auto inline-flex min-h-11 cursor-pointer items-center whitespace-nowrap underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-150 hover:decoration-current aria-[current=page]:decoration-current'
const SOLID = 'pointer-events-auto inline-flex min-h-11 cursor-pointer items-center rounded-md bg-turmeric px-3.5 pt-1 text-base font-bold whitespace-nowrap text-soot shadow-key transition-[transform,box-shadow] duration-75 hover:translate-y-px active:translate-y-1 active:shadow-key-down sm:min-h-12 sm:px-6 sm:text-xl'

export function TextButton({ className, ...props }: React.ComponentProps<'button'>) {
  return <button type="button" className={cn(TEXT, className)} {...props} />
}

export function SolidButton({ className, ...props }: React.ComponentProps<'button'>) {
  return <button type="button" className={cn(SOLID, className)} {...props} />
}

export function TextLink({ className, ...props }: React.ComponentProps<'a'>) {
  return <a className={cn(TEXT, className)} {...props} />
}

export function SolidLink({ className, ...props }: React.ComponentProps<'a'>) {
  return <a className={cn(SOLID, className)} {...props} />
}
