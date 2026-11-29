import TrainingTypeBadge from './TrainingTypeBadge.jsx'
import TrainingStatus from './TrainingStatus.jsx'
import './TrainingCard.css'

export default function TrainingCard({training}) {
    return (
        <article className="training-card">
            <TrainingTypeBadge type={training.type} className="training-card-header"/>
            <div className="training-card-body">
                <h3>{training.name}</h3>
                <p>{training.date} · {training.duration} min</p>
                <p>Trainer: @{training.trainerUsername}</p>
                <TrainingStatus date={training.date}/>
            </div>
        </article>
    )
}
