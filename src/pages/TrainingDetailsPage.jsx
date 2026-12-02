import {useState} from 'react'
import {Link, useNavigate, useParams} from 'react-router'
import Section from '../components/ui/Section.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import Button from '../components/ui/Button.jsx'
import TrainingTypeBadge from '../components/trainings/TrainingTypeBadge.jsx'
import TrainingStatus from '../components/trainings/TrainingStatus.jsx'
import Notice from '../components/ui/Notice.jsx'
import LoadState from '../components/ui/LoadState.jsx'
import useTrainings from '../hooks/useTrainings.js'
import useAuth from '../hooks/useAuth.js'
import useQuery from '../hooks/useQuery.js'
import useMountedRef from '../hooks/useMountedRef.js'
import {confirmDeleteTraining} from '../domain/trainingRules.js'

export default function TrainingDetailsPage() {
    const {trainingId} = useParams()
    const {fetchById, remove, canDelete} = useTrainings()
    const {session} = useAuth()
    const isTrainee = session.role === 'TRAINEE'
    const navigate = useNavigate()
    const mounted = useMountedRef()
    const query = useQuery(trainingId, (options) => fetchById(trainingId, options))
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState('')
    const training = query.data

    if (query.status === 'loading' || (query.status === 'error' && query.error.code !== 'NOT_FOUND')) {
        return (
            <Section id="training-details" title="Training">
                <LoadState status={query.status} error={query.error} label="the training" onRetry={query.retry}/>
                <Link to="/trainings">← Back to trainings</Link>
            </Section>
        )
    }

    if (!training) {
        return (
            <Section id="training-details" title="Training not found">
                <p className="empty-message">There is no training with id «{trainingId}».</p>
                <Link to="/trainings">← Back to trainings</Link>
            </Section>
        )
    }

    const {trainer, trainee} = training

    async function handleDelete() {
        if (!confirmDeleteTraining(training)) {
            return
        }

        setDeleting(true)
        setDeleteError('')
        const result = await remove(training)
        if (result.ok && mounted.current) {
            navigate('/trainings')
        } else if (!result.ok) {
            setDeleting(false)
            setDeleteError(`The training was not deleted. ${result.message}`)
        }
    }

    return (
        <Section id="training-details" title={training.name}>
            <Notice message={deleteError} variant="error" onClose={() => setDeleteError('')}/>
            <div className="details-grid">
                <article className="details-card">
                    <h4>Training</h4>
                    <TrainingTypeBadge type={training.type}/>
                    <TrainingStatus date={training.date}/>
                    <dl className="details-list">
                        <dt>Date</dt>
                        <dd>{training.date}</dd>
                        <dt>Duration</dt>
                        <dd>{training.duration} min</dd>
                    </dl>
                </article>

                <article className="details-card">
                    <h4>Trainer</h4>
                    <TrainingTypeBadge type={trainer.specialization}/>
                    <dl className="details-list">
                        <dt>Name</dt>
                        <dd>{trainer.firstName} {trainer.lastName}</dd>
                        <dt>Username</dt>
                        <dd>@{trainer.username}</dd>
                        <dt>Status</dt>
                        <dd>{trainer.isActive ? 'Active' : 'Inactive'}</dd>
                    </dl>
                </article>

                <article className="details-card">
                    <h4>Trainee</h4>
                    <dl className="details-list">
                        <dt>Name</dt>
                        <dd>{trainee.firstName} {trainee.lastName}</dd>
                        <dt>Date of birth</dt>
                        <dd>{trainee.dateOfBirth || '—'}</dd>
                        <dt>Status</dt>
                        <dd>{trainee.isActive ? 'Active' : 'Inactive'}</dd>
                    </dl>
                </article>
            </div>

            <div className="page-links">
                <Link to="/trainings">← Back to trainings</Link>
                {isTrainee && <ButtonLink to={`/trainings/${training.id}/edit`} variant="secondary">Edit name</ButtonLink>}
                {canDelete && (
                    <Button variant="danger" disabled={deleting} onClick={handleDelete}>
                        {deleting ? 'Deleting…' : 'Delete'}
                    </Button>
                )}
                {isTrainee && trainer.isActive && (
                    <ButtonLink to={`/trainings/new?trainer=${trainer.username}`}>
                        Plan another training with this trainer
                    </ButtonLink>
                )}
            </div>
        </Section>
    )
}
