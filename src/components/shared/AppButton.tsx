import type { ComponentProps } from 'react'
import { Button } from '../ui/button'

export function AppButton({
  variant = 'plain',
  size = 'plain',
  ...props
}: ComponentProps<typeof Button>) {
  return <Button variant={variant} size={size} {...props} />
}
