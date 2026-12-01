import {useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import LoadState from '../components/ui/LoadState.jsx'
import TrainerList from '../components/trainers/TrainerList.jsx'
import useSelectedTrainer from '../hooks/useSelectedTrainer.js'
import useProfile from '../hooks/useProfile.js'
import useQuery from '../hooks/useQuery.js'

export default function TrainersPage() {
    const {selectedUsername, selectTrainer} = useSelectedTrainer()
    const {status, error, profile, retry, fetchNotAssignedTrainers} = useProfile()
    const available = useQuery('not-assigned', fetchNotAssignedTrainers)
    const navigate = useNavigate()

    function handleSelect(username) {
        selectTrainer(username)
        navigate(`/trainings/new?trainer=${username}`)
    }

    return (
        <>
            <Section id="trainers" title="Your Trainers">
                <p>Choose a trainer to plan a new training.</p>
                {status === 'success'
                    ? <TrainerList items={profile.trainers} selectedUsername={selectedUsername} onSelect={handleSelect}/>
                    : <LoadState status={status} error={error} label="your trainers" onRetry={retry}/>}
            </Section>

            <Section id="available-trainers" title="Available Trainers">
                <p>Active trainers not assigned to you. Adding trainers will be available later.</p>
                {available.status === 'success'
                    ? <TrainerList items={available.data}/>
                    : <LoadState status={available.status} error={available.error} label="available trainers" onRetry={available.retry}/>}
            </Section>
        </>
    )
}
