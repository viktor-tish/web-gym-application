import TrainingTypeBadge from '../trainings/TrainingTypeBadge.jsx'
import './TrainerCard.css'

export default function TrainerCard({trainer}) {
    return (
        <article className="trainer-card">
            <h4>{trainer.firstName} {trainer.lastName}</h4>
            <p>@{trainer.username}</p>
            <TrainingTypeBadge type={trainer.specialization}/>
        </article>
    )
}
