import {useEffect} from 'react'
import {Link, useNavigate, useSearchParams} from 'react-router'
import TrainingDraft from '../components/trainings/TrainingDraft.jsx'
import Section from '../components/ui/Section.jsx'
import useSelectedTrainer from '../hooks/useSelectedTrainer.js'
import {trainers} from '../data/trainers.js'

export default function NewTrainingPage() {
    const [searchParams] = useSearchParams()
    const trainerUsername = searchParams.get('trainer')
    const trainer = trainers.find((item) => item.username === trainerUsername)
    const {clearSelection} = useSelectedTrainer()
    const navigate = useNavigate()

    useEffect(() => {
        if (!trainerUsername) {
            return
        }

        const previousTitle = document.title
        document.title = `New training with @${trainerUsername} · GymApp`

        return () => {
            document.title = previousTitle
        }
    }, [trainerUsername])

    function handleCancel() {
        clearSelection()
        navigate('/trainers')
    }

    return (
        <Section id="new-training" title="New Training">
            {!trainerUsername && (
                <p className="empty-message">
                    Choose a trainer first to plan a training. <Link to="/trainers">Choose a trainer</Link>
                </p>
            )}
            {trainerUsername && !trainer && (
                <p className="empty-message">
                    Trainer @{trainerUsername} was not found. <Link to="/trainers">Choose another trainer</Link>
                </p>
            )}
            {trainer && <TrainingDraft key={trainer.username} trainer={trainer} onCancel={handleCancel}/>}
        </Section>
    )
}
