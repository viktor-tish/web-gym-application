import {useState} from 'react'
import ProfileForm from './ProfileForm.jsx'
import ProfileDetails from './ProfileDetails.jsx'
import './ProfileEditor.css'

export default function ProfileEditor({profile, onCancel}) {
    const [draft, setDraft] = useState(profile)

    function handleChange(field, value) {
        setDraft((previous) => ({...previous, [field]: value}))
    }

    return (
        <div className="profile-editor">
            <ProfileForm draft={draft} onChange={handleChange} onCancel={onCancel}/>
            <div>
                <h4>Preview</h4>
                <ProfileDetails profile={draft}/>
                <p className="form-note">Changes are not saved: leaving this page restores the profile.</p>
            </div>
        </div>
    )
}
