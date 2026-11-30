import {useEffect} from 'react'
import {Link, useNavigate, useSearchParams} from 'react-router'
import TrainingDraft from '../components/trainings/TrainingDraft.jsx'
import Section from '../components/ui/Section.jsx'
import useTrainings from '../hooks/useTrainings.js'
import {emptyTraining} from '../domain/trainingRules.js'
import {trainers} from '../data/trainers.js'

export default function NewTrainingPage() {
    const [searchParams] = useSearchParams()
    const trainerUsername = searchParams.get('trainer') ?? ''
    const trainer = trainers.find((item) => item.username === trainerUsername)
    const {create} = useTrainings()
    const navigate = useNavigate()

    useEffect(() => {
        if (!trainer) {
            return
        }

        const previousTitle = document.title
        document.title = `New training with @${trainer.username} · GymApp`

        return () => {
            document.title = previousTitle
        }
    }, [trainer])

    function handleSubmit(values) {
        const result = create(values)
        if (result.ok) {
            navigate(`/trainings/${result.training.id}`)
        }
    }

    if (trainers.length === 0) {
        return (
            <Section id="new-training" title="New Training">
                <p className="empty-message">
                    You have no trainers yet. <Link to="/trainers">Choose a trainer</Link>
                </p>
            </Section>
        )
    }

    if (!trainer) {
        return (
            <Section id="new-training" title="New Training">
                <p className="empty-message">
                    {trainerUsername
                        ? `Trainer @${trainerUsername} was not found among your trainers.`
                        : 'A training is planned with a specific trainer.'}
                    {' '}
                    <Link to="/trainers">Choose a trainer</Link>
                </p>
            </Section>
        )
    }

    return (
        <Section id="new-training" title="New Training">
            <TrainingDraft
                key={trainer.username}
                mode="create"
                initialValues={{...emptyTraining, trainerUsername: trainer.username}}
                trainers={trainers}
                onSubmit={handleSubmit}
                onCancel={() => navigate('/trainings')}
            />
        </Section>
    )
}
