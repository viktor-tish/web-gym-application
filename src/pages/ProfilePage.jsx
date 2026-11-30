import {useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import ProfileDetails from '../components/profile/ProfileDetails.jsx'
import ProfileEditor from '../components/profile/ProfileEditor.jsx'
import {trainee} from '../data/trainee.js'

export default function ProfilePage({editing = false}) {
    const navigate = useNavigate()

    if (editing) {
        return (
            <Section id="profile" title="Edit Profile">
                <ProfileEditor profile={trainee} onCancel={() => navigate('/profile')}/>
            </Section>
        )
    }

    return (
        <Section id="profile" title="My Profile">
            <ProfileDetails profile={trainee}/>
            <div className="page-links">
                <ButtonLink to="/profile/edit">Edit profile</ButtonLink>
            </div>
        </Section>
    )
}
