import {Route, Routes} from 'react-router'
import AppLayout from './components/layout/AppLayout.jsx'
import ProtectedLayout from './components/layout/ProtectedLayout.jsx'
import TrainingsLayout from './components/layout/TrainingsLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import TrainingsPage from './pages/TrainingsPage.jsx'
import TrainingDetailsPage from './pages/TrainingDetailsPage.jsx'
import NewTrainingPage from './pages/NewTrainingPage.jsx'
import EditTrainingPage from './pages/EditTrainingPage.jsx'
import TrainersPage from './pages/TrainersPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import ChangePasswordPage from './pages/ChangePasswordPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import TraineeOnly from './components/layout/TraineeOnly.jsx'
import AuthProvider from './context/AuthProvider.jsx'

const links = [
    {to: '/', label: 'Home'},
    {to: '/trainings', label: 'Trainings'},
    {to: '/trainers', label: 'Trainers'},
    {to: '/profile', label: 'Profile'},
]

const trainerLinks = [
    {to: '/', label: 'Home'},
    {to: '/trainings', label: 'Trainings'},
    {to: '/profile', label: 'Profile'},
]

const guestLinks = [
    {to: '/login', label: 'Sign in'},
    {to: '/register', label: 'Register'},
]

export default function App() {
    return (
        <AuthProvider>
            <Routes>
                <Route element={<AppLayout links={guestLinks}/>}>
                    <Route path="login" element={<LoginPage/>}/>
                    <Route path="register" element={<RegisterPage/>}/>
                </Route>
                <Route element={<ProtectedLayout links={links} trainerLinks={trainerLinks}/>}>
                    <Route index element={<HomePage/>}/>
                    <Route path="trainings" element={<TrainingsLayout/>}>
                        <Route index element={<TrainingsPage/>}/>
                        <Route path=":trainingId" element={<TrainingDetailsPage/>}/>
                        <Route element={<TraineeOnly/>}>
                            <Route path="new" element={<NewTrainingPage/>}/>
                            <Route path=":trainingId/edit" element={<EditTrainingPage/>}/>
                        </Route>
                    </Route>
                    <Route path="profile" element={<ProfilePage/>}/>
                    <Route element={<TraineeOnly/>}>
                        <Route path="trainers" element={<TrainersPage/>}/>
                        <Route path="profile/edit" element={<ProfilePage editing/>}/>
                    </Route>
                    <Route path="profile/password" element={<ChangePasswordPage/>}/>
                    <Route path="*" element={<NotFoundPage/>}/>
                </Route>
            </Routes>
        </AuthProvider>
    )
}
