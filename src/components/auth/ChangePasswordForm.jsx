import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'
import describedBy from '../ui/describedBy.js'
import {PASSWORD_MIN} from '../../domain/authRules.js'
import PasswordInput from "../ui/PasswordInput.jsx";

export default function ChangePasswordForm({values, errors, submitting, submitError, onChange, onSubmit, onCancel}) {
    function handleSubmit(event) {
        event.preventDefault()
        onSubmit()
    }

    return (
        <form className="auth-form" noValidate onSubmit={handleSubmit}>
            {submitError && <p className="form-error" role="alert">{submitError}</p>}

            <FormField id="old-password" label="Current password" error={errors.oldPassword}>
                <PasswordInput
                    id="old-password"
                    type="password"
                    autoComplete="current-password"
                    value={values.oldPassword}
                    aria-invalid={Boolean(errors.oldPassword)}
                    aria-describedby={describedBy('old-password', false, errors.oldPassword)}
                    onChange={(event) => onChange('oldPassword', event.target.value)}
                />
            </FormField>

            <FormField id="new-password" label="New password" hint={`At least ${PASSWORD_MIN} characters`} error={errors.newPassword}>
                <PasswordInput
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    value={values.newPassword}
                    aria-invalid={Boolean(errors.newPassword)}
                    aria-describedby={describedBy('new-password', true, errors.newPassword)}
                    onChange={(event) => onChange('newPassword', event.target.value)}
                />
            </FormField>

            <FormField id="confirm-password" label="Repeat new password" error={errors.confirmPassword}>
                <PasswordInput
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    value={values.confirmPassword}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={describedBy('confirm-password', false, errors.confirmPassword)}
                    onChange={(event) => onChange('confirmPassword', event.target.value)}
                />
            </FormField>

            <div className="form-actions">
                <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Change password'}</Button>
                <Button variant="secondary" disabled={submitting} onClick={onCancel}>Cancel</Button>
            </div>
        </form>
    )
}
