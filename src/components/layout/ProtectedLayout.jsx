import {Navigate, useLocation} from 'react-router'
import AppLayout from './AppLayout.jsx'
import UserStatus from './UserStatus.jsx'
import SelectedTrainerStatus from '../trainers/SelectedTrainerStatus.jsx'
import ProfileProvider from '../../context/ProfileProvider.jsx'
import TrainingsProvider from '../../context/TrainingsProvider.jsx'
import SelectedTrainerProvider from '../../context/SelectedTrainerProvider.jsx'
import useAuth from '../../hooks/useAuth.js'

export default function ProtectedLayout({links, trainerLinks}) {
    const {session} = useAuth()
    const location = useLocation()

    if (!session) {
        return <Navigate to="/login" replace state={{from: `${location.pathname}${location.search}`}}/>
    }

    return (
        <ProfileProvider key={session.username}>
            <TrainingsProvider>
                <SelectedTrainerProvider>
                    <AppLayout
                        links={session.role === 'TRAINER' ? trainerLinks : links}
                        status={
                            <>
                                {session.role === 'TRAINEE' && <SelectedTrainerStatus/>}
                                <UserStatus/>
                            </>
                        }
                    />
                </SelectedTrainerProvider>
            </TrainingsProvider>
        </ProfileProvider>
    )
}
