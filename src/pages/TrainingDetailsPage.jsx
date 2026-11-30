import {Link, useNavigate, useParams} from 'react-router'
import Section from '../components/ui/Section.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import Button from '../components/ui/Button.jsx'
import TrainingTypeBadge from '../components/trainings/TrainingTypeBadge.jsx'
import TrainingStatus from '../components/trainings/TrainingStatus.jsx'
import useTrainings from '../hooks/useTrainings.js'
import {confirmDeleteTraining} from '../domain/trainingRules.js'

export default function TrainingDetailsPage() {
    const {trainingId} = useParams()
    const {getById, remove} = useTrainings()
    const navigate = useNavigate()
    const training = getById(trainingId)

    if (!training) {
        return (
            <Section id="training-details" title="Training not found">
                <p className="empty-message">There is no training with id «{trainingId}».</p>
                <Link to="/trainings">← Back to trainings</Link>
            </Section>
        )
    }

    const {trainer, trainee} = training

    function handleDelete() {
        if (confirmDeleteTraining(training) && remove(training.id).ok) {
            navigate('/trainings')
        }
    }

    return (
        <Section id="training-details" title={training.name}>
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
                <ButtonLink to={`/trainings/${training.id}/edit`} variant="secondary">Edit name</ButtonLink>
                <Button variant="danger" onClick={handleDelete}>Delete</Button>
                {trainer.isActive && (
                    <ButtonLink to={`/trainings/new?trainer=${trainer.username}`}>
                        Plan another training with this trainer
                    </ButtonLink>
                )}
            </div>
        </Section>
    )
}
