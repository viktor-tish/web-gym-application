import {useState} from 'react'
import ProfileForm from './ProfileForm.jsx'
import ProfileDetails from './ProfileDetails.jsx'
import {toProfileValues, validateProfile} from '../../domain/profileRules.js'
import {hasErrors} from '../../domain/trainingRules.js'
import './ProfileEditor.css'

export default function ProfileEditor({profile, onSave, onCancel}) {
    const [initial] = useState(() => toProfileValues(profile))
    const [draft, setDraft] = useState(initial)
    const [submitted, setSubmitted] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState('')
    const [serverErrors, setServerErrors] = useState({})

    const errors = submitted ? {...serverErrors, ...validateProfile(draft)} : {}
    const dirty = Object.keys(initial).some((field) => draft[field] !== initial[field])

    function handleChange(field, value) {
        setDraft((previous) => ({...previous, [field]: value}))
        setServerErrors({})
    }

    async function handleSubmit() {
        setSubmitted(true)
        if (hasErrors(validateProfile(draft))) {
            return
        }

        setSubmitting(true)
        setSubmitError('')
        const result = await onSave(draft)
        if (!result.ok) {
            setSubmitting(false)
            setSubmitError(result.message ?? '')
            setServerErrors(result.errors ?? {})
        }
    }

    function handleCancel() {
        if (!dirty || window.confirm('Discard unsaved changes?')) {
            onCancel()
        }
    }

    return (
        <div className="profile-editor">
            <ProfileForm
                draft={draft}
                errors={errors}
                submitting={submitting}
                submitError={submitError}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
            />
            <div>
                <h4>Preview</h4>
                <ProfileDetails profile={{...profile, ...draft}}/>
                <p className="form-note">The profile is saved only after successful validation.</p>
            </div>
        </div>
    )
}
