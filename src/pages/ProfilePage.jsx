import {useState} from 'react'
import {useLocation, useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import Notice from '../components/ui/Notice.jsx'
import LoadState from '../components/ui/LoadState.jsx'
import ProfileDetails from '../components/profile/ProfileDetails.jsx'
import ProfileEditor from '../components/profile/ProfileEditor.jsx'
import useProfile from '../hooks/useProfile.js'
import useAuth from '../hooks/useAuth.js'

export default function ProfilePage({editing = false}) {
    const navigate = useNavigate()
    const {session} = useAuth()
    const location = useLocation()
    const [passwordNotice, setPasswordNotice] = useState(location.state?.notice ?? '')
    const {status, error, profile, retry, update, notice, clearNotice} = useProfile()
    const title = editing ? 'Edit Profile' : 'My Profile'

    async function handleSave(values) {
        const result = await update(values)
        if (result.ok) {
            navigate('/profile')
        }
        return result
    }

    if (status !== 'success') {
        return (
            <Section id="profile" title={title}>
                <LoadState status={status} error={error} label="the profile" onRetry={retry}/>
            </Section>
        )
    }

    if (editing) {
        return (
            <Section id="profile" title={title}>
                <ProfileEditor profile={profile} onSave={handleSave} onCancel={() => navigate('/profile')}/>
            </Section>
        )
    }

    return (
        <Section id="profile" title={title}>
            <Notice message={notice} onClose={clearNotice}/>
            <Notice message={passwordNotice} onClose={() => setPasswordNotice('')}/>
            <ProfileDetails profile={profile}/>
            <div className="page-links">
                {session.role === 'TRAINEE' && <ButtonLink to="/profile/edit">Edit profile</ButtonLink>}
                <ButtonLink to="/profile/password" variant="secondary">Change password</ButtonLink>
            </div>
        </Section>
    )
}
