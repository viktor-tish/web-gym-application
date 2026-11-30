import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'

export default function ProfileForm({draft, onChange, onCancel}) {
    return (
        <form className="profile-form" onSubmit={(event) => event.preventDefault()}>
            <FormField id="profile-first-name" label="First name">
                <input
                    id="profile-first-name"
                    type="text"
                    value={draft.firstName}
                    onChange={(event) => onChange('firstName', event.target.value)}
                />
            </FormField>

            <FormField id="profile-last-name" label="Last name">
                <input
                    id="profile-last-name"
                    type="text"
                    value={draft.lastName}
                    onChange={(event) => onChange('lastName', event.target.value)}
                />
            </FormField>

            <FormField id="profile-birth-date" label="Date of birth">
                <input
                    id="profile-birth-date"
                    type="date"
                    value={draft.dateOfBirth}
                    onChange={(event) => onChange('dateOfBirth', event.target.value)}
                />
            </FormField>

            <FormField id="profile-address" label="Address">
                <input
                    id="profile-address"
                    type="text"
                    value={draft.address}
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
                <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled>Save will be available later</Button>
            </div>
        </form>
    )
}
