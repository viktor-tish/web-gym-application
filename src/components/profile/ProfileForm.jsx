import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'
import describedBy from '../ui/describedBy.js'
import {ADDRESS_MAX, MIN_AGE, PROFILE_NAME_MAX} from '../../domain/profileRules.js'

export default function ProfileForm({draft, errors, submitting, submitError, onChange, onSubmit, onCancel}) {
    function handleSubmit(event) {
        event.preventDefault()
        onSubmit()
    }

    return (
        <form className="profile-form" noValidate onSubmit={handleSubmit}>
            {submitError && <p className="form-error" role="alert">{submitError}</p>}
            <FormField
                id="profile-first-name"
                label="First name"
                hint={`Required, up to ${PROFILE_NAME_MAX} characters`}
                error={errors.firstName}
            >
                <input
                    id="profile-first-name"
                    type="text"
                    value={draft.firstName}
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby={describedBy('profile-first-name', true, errors.firstName)}
                    onChange={(event) => onChange('firstName', event.target.value)}
                />
            </FormField>

            <FormField
                id="profile-last-name"
                label="Last name"
                hint={`Required, up to ${PROFILE_NAME_MAX} characters`}
                error={errors.lastName}
            >
                <input
                    id="profile-last-name"
                    type="text"
                    value={draft.lastName}
                    aria-invalid={Boolean(errors.lastName)}
                    aria-describedby={describedBy('profile-last-name', true, errors.lastName)}
                    onChange={(event) => onChange('lastName', event.target.value)}
                />
            </FormField>

            <FormField
                id="profile-birth-date"
                label="Date of birth"
                hint={`Optional, at least ${MIN_AGE} years old`}
                error={errors.dateOfBirth}
            >
                <input
                    id="profile-birth-date"
                    type="date"
                    value={draft.dateOfBirth}
                    aria-invalid={Boolean(errors.dateOfBirth)}
                    aria-describedby={describedBy('profile-birth-date', true, errors.dateOfBirth)}
                    onChange={(event) => onChange('dateOfBirth', event.target.value)}
                />
            </FormField>

            <FormField
                id="profile-address"
                label="Address"
                hint={`Optional, up to ${ADDRESS_MAX} characters`}
                error={errors.address}
            >
                <input
                    id="profile-address"
                    type="text"
                    value={draft.address}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={describedBy('profile-address', true, errors.address)}
                    onChange={(event) => onChange('address', event.target.value)}
                />
            </FormField>

            <label className="checkbox-field">
                <input
                    type="checkbox"
                    checked={draft.isActive}
                    onChange={(event) => onChange('isActive', event.target.checked)}
                />
                Active
            </label>

            <div className="form-actions">
                <Button variant="secondary" disabled={submitting} onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save profile'}</Button>
            </div>
        </form>
    )
}
