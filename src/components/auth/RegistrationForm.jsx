import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'
import describedBy from '../ui/describedBy.js'
import {ADDRESS_MAX, MIN_AGE, PROFILE_NAME_MAX} from '../../domain/profileRules.js'

const fields = [
    {name: 'firstName', label: 'First name', type: 'text', hint: `Required, up to ${PROFILE_NAME_MAX} characters`},
    {name: 'lastName', label: 'Last name', type: 'text', hint: `Required, up to ${PROFILE_NAME_MAX} characters`},
    {name: 'dateOfBirth', label: 'Date of birth', type: 'date', hint: `Optional, at least ${MIN_AGE} years old`},
    {name: 'address', label: 'Address', type: 'text', hint: `Optional, up to ${ADDRESS_MAX} characters`},
]

export default function RegistrationForm({values, errors, submitting, submitError, onChange, onSubmit}) {
    function handleSubmit(event) {
        event.preventDefault()
        onSubmit()
    }

    return (
        <form className="auth-form" noValidate onSubmit={handleSubmit}>
            {submitError && <p className="form-error" role="alert">{submitError}</p>}

            {fields.map((field) => {
                const id = `register-${field.name}`
                return (
                    <FormField key={field.name} id={id} label={field.label} hint={field.hint} error={errors[field.name]}>
                        <input
                            id={id}
                            type={field.type}
                            value={values[field.name]}
                            aria-invalid={Boolean(errors[field.name])}
                            aria-describedby={describedBy(id, true, errors[field.name])}
                            onChange={(event) => onChange(field.name, event.target.value)}
                        />
                    </FormField>
                )
            })}

            <div className="form-actions">
                <Button type="submit" disabled={submitting}>{submitting ? 'Registering…' : 'Register'}</Button>
            </div>
        </form>
    )
}
