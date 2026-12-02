import {useState} from 'react'
import {Link} from 'react-router'
import TrainingTypeBadge from './TrainingTypeBadge.jsx'
import TrainingStatus from './TrainingStatus.jsx'
import Button from '../ui/Button.jsx'
import './TrainingCard.css'

export default function TrainingCard({training, deleting = false, onDelete}) {
    const [expanded, setExpanded] = useState(false)

    return (
        <article className="training-card">
            <TrainingTypeBadge type={training.type} className="training-card-header"/>
            <div className="training-card-body">
                <h3>
                    <Link className="training-card-link" to={`/trainings/${training.id}`}>{training.name}</Link>
                </h3>
                <p>{training.date}</p>
                <TrainingStatus date={training.date}/>
                {expanded && (
                    <div id={`details-${training.id}`}>
                        <p>Duration: {training.duration} min</p>
                        {training.traineeUsername
                            ? <p>Trainee: @{training.traineeUsername}</p>
                            : <p>Trainer: @{training.trainerUsername}</p>}
                    </div>
                )}
                <div className="training-card-actions">
                    <Button
                        variant="secondary"
                        onClick={() => setExpanded((value) => !value)}
                        aria-expanded={expanded}
                        aria-controls={`details-${training.id}`}
                    >
                        {expanded ? 'Hide details' : 'Show details'}
                    </Button>
                    {onDelete && (
                        <Button variant="danger" disabled={deleting} onClick={() => onDelete(training)}>
                            {deleting ? 'Deleting…' : 'Delete'}
                        </Button>
                    )}
                </div>
            </div>
        </article>
    )
}
