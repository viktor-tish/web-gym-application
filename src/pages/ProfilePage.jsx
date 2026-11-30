import {useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import Notice from '../components/ui/Notice.jsx'
import ProfileDetails from '../components/profile/ProfileDetails.jsx'
import ProfileEditor from '../components/profile/ProfileEditor.jsx'
import useProfile from '../hooks/useProfile.js'

export default function ProfilePage({editing = false}) {
    const navigate = useNavigate()
    const {profile, update, notice, clearNotice} = useProfile()

    function handleSave(values) {
        const result = update(values)
        if (result.ok) {
            navigate('/profile')
        }
    }

    if (editing) {
        return (
            <Section id="profile" title="Edit Profile">
                <ProfileEditor profile={profile} onSave={handleSave} onCancel={() => navigate('/profile')}/>
            </Section>
        )
    }

    return (
        <Section id="profile" title="My Profile">
            <Notice message={notice} onClose={clearNotice}/>
            <ProfileDetails profile={profile}/>
            <div className="page-links">
                <ButtonLink to="/profile/edit">Edit profile</ButtonLink>
            </div>
        </Section>
    )
}
