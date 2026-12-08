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
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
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
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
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
        id={id}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        aria-invalid={invalid}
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