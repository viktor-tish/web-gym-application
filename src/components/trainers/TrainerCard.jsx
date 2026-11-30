import TrainingTypeBadge from '../trainings/TrainingTypeBadge.jsx'
import Button from '../ui/Button.jsx'
import './TrainerCard.css'

export default function TrainerCard({trainer, selected = false, onSelect}) {
    return (
        <article className={selected ? 'trainer-card trainer-card-selected' : 'trainer-card'}>
            <h4>{trainer.firstName} {trainer.lastName}</h4>
            <p>@{trainer.username}</p>
            <TrainingTypeBadge type={trainer.specialization}/>
            {onSelect && (
                <div className="trainer-card-actions">
                    <Button
                        variant={selected ? 'secondary' : 'primary'}
                        onClick={() => onSelect(trainer.username)}
                        aria-pressed={selected}
                    >
                        {selected ? 'Selected' : 'Choose'}
                    </Button>
                </div>
            )}
        </article>
    )
}
