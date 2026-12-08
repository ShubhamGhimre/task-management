import * as React from 'react'
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
} from 'react-hook-form'
import type {
  ControllerProps,
  FieldPath,
  FieldValues,
} from 'react-hook-form'
import { Label } from '@/components/ui/label'
import { cn } from 'cn'

const Form = FormProvider

interface FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  name: TName
}

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue,
)

function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: ControllerProps<TFieldValues, TName>) {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}

const FormItemContext = React.createContext<{ id: string }>(
  {} as { id: string },
)

function FormItem({ className, ...props }: React.ComponentProps<'div'>) {
  const id = React.useId()

  return (
    <FormItemContext.Provider value={{ id }}>
      <div className={cn('space-y-2', className)} {...props} />
    </FormItemContext.Provider>
  )
}

function useFormField() {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)
  const { getFieldState } = useFormContext()
  const formState = useFormState({ name: fieldContext.name })
  const fieldState = getFieldState(fieldContext.name, formState)

  if (!fieldContext.name) {
    throw new Error('FormField components must be nested inside FormField.')
  }

  return {
    ...fieldState,
    id: itemContext.id,
    name: fieldContext.name,
    formItemId: `${itemContext.id}-form-item`,
    formDescriptionId: `${itemContext.id}-form-item-description`,
    formMessageId: `${itemContext.id}-form-item-message`,
  }
}

function FormLabel({
  className,
  suppressError = false,
  ...props
}: React.ComponentProps<typeof Label> & { suppressError?: boolean }) {
  const { error, formItemId } = useFormField()

  return (
    <Label
      className={cn(error && !suppressError && 'text-destructive-text', className)}
      htmlFor={formItemId}
      {...props}
    />
  )
}

function FormControl({
  children,
  suppressError = false,
  ...props
}: React.ComponentProps<'div'> & { suppressError?: boolean }) {
  const { error, formDescriptionId, formItemId, formMessageId } = useFormField()
  const control = React.Children.only(children) as React.ReactElement

  return React.cloneElement(control, {
    'aria-describedby': error && !suppressError
      ? `${formDescriptionId} ${formMessageId}`
      : formDescriptionId,
    'aria-invalid': Boolean(error && !suppressError),
    id: formItemId,
    ...props,
  })
}

function FormDescription({
  className,
  ...props
}: React.ComponentProps<'p'>) {
  const { formDescriptionId } = useFormField()

  return (
    <p
      className={cn('text-muted-foreground text-sm', className)}
      id={formDescriptionId}
      {...props}
    />
  )
}

function FormMessage({
  className,
  children,
  suppress = false,
  ...props
}: React.ComponentProps<'p'> & { suppress?: boolean }) {
  const { error, formMessageId } = useFormField()
  const body = error ? String(error.message ?? '') : children

  if (suppress || !body) return null

  return (
    <p
      role={error ? 'alert' : undefined}
      className={cn('text-destructive-text text-sm', className)}
      id={formMessageId}
      {...props}
    >
      {body}
    </p>
  )
}

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
}
