import AppLayout from './components/layout/AppLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import NewTrainingPage from "./pages/NewTrainingPage.jsx";

const links = [
    {href: '#about', label: 'About'},
    {href: '#trainings', label: 'Trainings'},
    {href: '#new-training', label: 'New training'},
]

export default function App() {
    return (
        <AppLayout
            title="GymApp"
            subtitle="Track your trainings, stay on top of your goals."
            links={links}
        >
            <HomePage/>
            <NewTrainingPage/>
        </AppLayout>
    )
}
