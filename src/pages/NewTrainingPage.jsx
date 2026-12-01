import {useEffect} from 'react'
import {Link, useNavigate, useSearchParams} from 'react-router'
import TrainingDraft from '../components/trainings/TrainingDraft.jsx'
import Section from '../components/ui/Section.jsx'
import LoadState from '../components/ui/LoadState.jsx'
import useTrainings from '../hooks/useTrainings.js'
import useProfile from '../hooks/useProfile.js'
import useMountedRef from '../hooks/useMountedRef.js'
import {emptyTraining} from '../domain/trainingRules.js'

export default function NewTrainingPage() {
    const [searchParams] = useSearchParams()
    const trainerUsername = searchParams.get('trainer') ?? ''
    const {status, error, profile, retry} = useProfile()
    const trainers = profile?.trainers ?? []
    const trainer = trainers.find((item) => item.username === trainerUsername)
    const {create} = useTrainings()
    const navigate = useNavigate()
    const mounted = useMountedRef()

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

    async function handleSubmit(values) {
        const result = await create(values)
        if (result.ok && mounted.current) {
            navigate(`/trainings/${result.training.id}`)
        }
        return result
    }

    if (status !== 'success') {
        return (
            <Section id="new-training" title="New Training">
                <LoadState status={status} error={error} label="your trainers" onRetry={retry}/>
            </Section>
        )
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
