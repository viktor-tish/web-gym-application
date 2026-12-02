import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'
import PasswordInput from '../ui/PasswordInput.jsx'
import describedBy from '../ui/describedBy.js'
import {PASSWORD_MIN} from '../../domain/authRules.js'

export default function LoginForm({values, errors, submitting, submitError, onChange, onSubmit}) {
    function handleSubmit(event) {
        event.preventDefault()
        onSubmit()
    }

    return (
        <form className="auth-form" noValidate onSubmit={handleSubmit}>
            {submitError && <p className="form-error" role="alert">{submitError}</p>}

            <FormField id="login-username" label="Username" error={errors.username}>
                <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    value={values.username}
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={describedBy('login-username', false, errors.username)}
                    onChange={(event) => onChange('username', event.target.value)}
                />
            </FormField>

            <FormField id="login-password" label="Password" hint={`At least ${PASSWORD_MIN} characters`} error={errors.password}>
                <PasswordInput
                    id="login-password"
                    autoComplete="current-password"
                    value={values.password}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={describedBy('login-password', true, errors.password)}
                    onChange={(event) => onChange('password', event.target.value)}
                />
            </FormField>

            <div className="form-actions">
                <Button type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
            </div>
        </form>
    )
}
