import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from 'cn'
import type { Ref } from 'react'

export interface FilterSelectOption {
  value: string
  label: string
}

interface FilterSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: readonly FilterSelectOption[]
  placeholder: string
  'aria-label': string
  groupLabel?: string
  /** Width-only overrides; height and typography stay consistent. */
  className?: string
  onOpenChange?: (open: boolean) => void
  onBlur?: () => void
  triggerRef?: Ref<HTMLButtonElement>
}

export function FilterSelect({
  value,
  onValueChange,
  options,
  placeholder,
  'aria-label': ariaLabel,
  groupLabel,
  className,
  onOpenChange,
  onBlur,
  triggerRef,
}: FilterSelectProps) {
  const items = Object.fromEntries(options.map(({ value, label }) => [value, label]))

  return (
    <Select
      value={value}
      items={items}
      onOpenChange={onOpenChange}
      onValueChange={(nextValue) => {
        if (nextValue !== null) onValueChange(nextValue)
      }}
    >
      <SelectTrigger
        ref={triggerRef}
        aria-label={ariaLabel}
        onBlur={onBlur}
        className={cn('h-9 w-full text-sm md:w-40', className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent side="bottom" sideOffset={4} align="start">
        <SelectGroup>
          {groupLabel && <SelectLabel>{groupLabel}</SelectLabel>}
          {options.map(({ value: optionValue, label }) => (
            <SelectItem key={optionValue} value={optionValue}>
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}