import {Link, useNavigate, useParams} from 'react-router'
import TrainingDraft from '../components/trainings/TrainingDraft.jsx'
import Section from '../components/ui/Section.jsx'
import useTrainings from '../hooks/useTrainings.js'
import {trainers} from '../data/trainers.js'

export default function EditTrainingPage() {
    const {trainingId} = useParams()
    const {getById, update} = useTrainings()
    const navigate = useNavigate()
    const training = getById(trainingId)

    if (!training) {
        return (
            <Section id="edit-training" title="Training not found">
                <p className="empty-message">There is no training with id «{trainingId}».</p>
                <Link to="/trainings">← Back to trainings</Link>
            </Section>
        )
    }

    function handleSubmit(values) {
        const result = update(training.id, values)
        if (result.ok) {
            navigate(`/trainings/${training.id}`)
        }
    }

    const formTrainers = trainers.some((item) => item.username === training.trainer.username)
        ? trainers
        : [...trainers, training.trainer]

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
                trainers={formTrainers}
                onSubmit={handleSubmit}
                onCancel={() => navigate(`/trainings/${training.id}`)}
            />
        </Section>
    )
}
