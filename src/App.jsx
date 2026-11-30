import {Route, Routes} from 'react-router'
import AppLayout from './components/layout/AppLayout.jsx'
import TrainingsLayout from './components/layout/TrainingsLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import TrainingsPage from './pages/TrainingsPage.jsx'
import TrainingDetailsPage from './pages/TrainingDetailsPage.jsx'
import NewTrainingPage from './pages/NewTrainingPage.jsx'
import TrainersPage from './pages/TrainersPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import EditTrainingPage from './pages/EditTrainingPage.jsx'
import SelectedTrainerProvider from './context/SelectedTrainerProvider.jsx'
import TrainingsProvider from './context/TrainingsProvider.jsx'
import ProfileProvider from './context/ProfileProvider.jsx'
import SelectedTrainerStatus from './components/trainers/SelectedTrainerStatus.jsx'

const links = [
    {to: '/', label: 'Home'},
    {to: '/trainings', label: 'Trainings'},
    {to: '/trainers', label: 'Trainers'},
    {to: '/profile', label: 'Profile'},
]

export default function App() {
    return (
        <ProfileProvider>
            <TrainingsProvider>
                <SelectedTrainerProvider>
                    <Routes>
                        <Route
                            element={
                                <AppLayout
                                    title="GymApp"
                                    subtitle="Track your trainings, stay on top of your goals."
                                    links={links}
                                    status={<SelectedTrainerStatus/>}
                                />
                            }
                        >
                            <Route index element={<HomePage/>}/>
                            <Route path="trainings" element={<TrainingsLayout/>}>
                                <Route index element={<TrainingsPage/>}/>
                                <Route path="new" element={<NewTrainingPage/>}/>
                                <Route path=":trainingId" element={<TrainingDetailsPage/>}/>
                                <Route path=":trainingId/edit" element={<EditTrainingPage/>}/>
                            </Route>
                            <Route path="trainers" element={<TrainersPage/>}/>
                            <Route path="profile" element={<ProfilePage/>}/>
                            <Route path="profile/edit" element={<ProfilePage editing/>}/>
                            <Route path="*" element={<NotFoundPage/>}/>
                        </Route>
                    </Routes>
                </SelectedTrainerProvider>
            </TrainingsProvider>
        </ProfileProvider>
    )
}
