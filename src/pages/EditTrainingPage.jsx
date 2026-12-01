import {Link, useNavigate, useParams} from 'react-router'
import TrainingDraft from '../components/trainings/TrainingDraft.jsx'
import Section from '../components/ui/Section.jsx'
import LoadState from '../components/ui/LoadState.jsx'
import useTrainings from '../hooks/useTrainings.js'
import useQuery from '../hooks/useQuery.js'
import useMountedRef from '../hooks/useMountedRef.js'

export default function EditTrainingPage() {
    const {trainingId} = useParams()
    const {fetchById, update} = useTrainings()
    const navigate = useNavigate()
    const mounted = useMountedRef()
    const query = useQuery(trainingId, (options) => fetchById(trainingId, options))
    const training = query.data

    if (query.status === 'error' && query.error.code === 'NOT_FOUND') {
        return (
            <Section id="edit-training" title="Training not found">
                <p className="empty-message">There is no training with id «{trainingId}».</p>
                <Link to="/trainings">← Back to trainings</Link>
            </Section>
        )
    }

    if (query.status !== 'success') {
        return (
            <Section id="edit-training" title="Edit Training">
                <LoadState status={query.status} error={query.error} label="the training" onRetry={query.retry}/>
            </Section>
        )
    }

    async function handleSubmit(values) {
        const result = await update(training.id, values)
        if (result.ok && mounted.current) {
            navigate(`/trainings/${training.id}`)
        }
        return result
    }

    return (
        <Section id="edit-training" title="Edit Training">
            <TrainingDraft
                key={training.id}
                mode="edit"
                initialValues={{
                    trainerUsername: training.trainer.username,
                    name: training.name,
                    date: training.date,
                    duration: String(training.duration),
                }}
                trainers={[training.trainer]}
                onSubmit={handleSubmit}
                onCancel={() => navigate(`/trainings/${training.id}`)}
            />
        </Section>
    )
}
