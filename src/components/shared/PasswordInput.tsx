import { useId, useState, type ComponentProps } from 'react'
import { useLanguage } from '@/locales/LanguageContext'
import { AppButton } from './AppButton'
import { AppIcon } from './AppIcon'

export function PasswordInput({ id, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)
  const generatedId = useId()
  const inputId = id ?? generatedId
  const label = t(visible ? 'auth.hidePassword' : 'auth.showPassword')
  return (
    <div className="password-field">
      <input {...props} id={inputId} type={visible ? 'text' : 'password'} />
      <AppButton
        type="button"
        className="icon-button password-toggle"
        disabled={props.disabled}
        aria-label={label}
        title={label}
        aria-controls={inputId}
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
      >
        <AppIcon name={visible ? 'eyeOff' : 'eye'} size={18} />
      </AppButton>
    </div>
  )
}
