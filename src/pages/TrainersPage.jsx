import {useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import TrainerList from '../components/trainers/TrainerList.jsx'
import useSelectedTrainer from '../hooks/useSelectedTrainer.js'
import {trainers} from '../data/trainers.js'
import {notAssignedTrainers} from '../data/notAssignedTrainers.js'

export default function TrainersPage() {
    const {selectedUsername, selectTrainer} = useSelectedTrainer()
    const navigate = useNavigate()

    function handleSelect(username) {
        selectTrainer(username)
        navigate(`/trainings/new?trainer=${username}`)
    }

    return (
        <>
            <Section id="trainers" title="Your Trainers">
                <p>Choose a trainer to plan a new training.</p>
                <TrainerList items={trainers} selectedUsername={selectedUsername} onSelect={handleSelect}/>
            </Section>

            <Section id="available-trainers" title="Available Trainers">
                <p>Active trainers not assigned to you. Adding trainers will be available later.</p>
                <TrainerList items={notAssignedTrainers}/>
            </Section>
        </>
    )
}
