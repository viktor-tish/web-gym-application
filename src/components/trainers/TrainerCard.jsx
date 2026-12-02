import TrainingTypeBadge from '../trainings/TrainingTypeBadge.jsx'
import Button from '../ui/Button.jsx'
import './TrainerCard.css'

export default function TrainerCard({trainer, selected = false, onSelect, onAdd, onRemove, busy = false}) {
    return (
        <article className={selected ? 'trainer-card trainer-card-selected' : 'trainer-card'}>
            <h4>{trainer.firstName} {trainer.lastName}</h4>
            <p>@{trainer.username}</p>
            <TrainingTypeBadge type={trainer.specialization}/>
            {(onSelect || onAdd || onRemove) && (
                <div className="trainer-card-actions">
                    {onSelect && (
                        <Button
                            variant={selected ? 'secondary' : 'primary'}
                            onClick={() => onSelect(trainer.username)}
                            aria-pressed={selected}
                        >
                            {selected ? 'Selected' : 'Choose'}
                        </Button>
                    )}
                    {onAdd && (
                        <Button disabled={busy} onClick={() => onAdd(trainer)}>Add</Button>
                    )}
                    {onRemove && (
                        <Button variant="danger" disabled={busy} onClick={() => onRemove(trainer)}>Remove</Button>
                    )}
                </div>
            )}
        </article>
    )
}
