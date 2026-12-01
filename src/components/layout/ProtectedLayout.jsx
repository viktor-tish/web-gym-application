import {Navigate, useLocation} from 'react-router'
import AppLayout from './AppLayout.jsx'
import UserStatus from './UserStatus.jsx'
import Section from '../ui/Section.jsx'
import SelectedTrainerStatus from '../trainers/SelectedTrainerStatus.jsx'
import ProfileProvider from '../../context/ProfileProvider.jsx'
import TrainingsProvider from '../../context/TrainingsProvider.jsx'
import SelectedTrainerProvider from '../../context/SelectedTrainerProvider.jsx'
import useAuth from '../../hooks/useAuth.js'

export default function ProtectedLayout({links}) {
    const {session} = useAuth()
    const location = useLocation()

    if (!session) {
        return <Navigate to="/login" replace state={{from: `${location.pathname}${location.search}`}}/>
    }

    if (session.role !== 'TRAINEE') {
        return (
            <AppLayout links={[]} status={<UserStatus/>}>
                <Section id="trainer" title="Trainer account">
                    <p className="empty-message">The trainer interface is not available yet.</p>
                </Section>
            </AppLayout>
        )
    }

    return (
        <ProfileProvider key={session.username}>
            <TrainingsProvider>
                <SelectedTrainerProvider>
                    <AppLayout
                        links={links}
                        status={
                            <>
                                <SelectedTrainerStatus/>
                                <UserStatus/>
                            </>
                        }
                    />
                </SelectedTrainerProvider>
            </TrainingsProvider>
        </ProfileProvider>
    )
}
