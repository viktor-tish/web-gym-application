import TrainerCard from './TrainerCard.jsx'

export default function TrainerList({items, selectedUsername, onSelect, onAdd, onRemove, busy = false, emptyMessage = 'No trainers assigned yet.'}) {
    if (items.length === 0) {
        return <p className="empty-message">{emptyMessage}</p>
    }

    return (
        <ul className="card-grid">
            {items.map((trainer) => (
                <li key={trainer.username}>
                    <TrainerCard
                        trainer={trainer}
                        selected={trainer.username === selectedUsername}
                        onSelect={onSelect}
                        onAdd={onAdd}
                        onRemove={onRemove}
                        busy={busy}
                    />
                </li>
            ))}
        </ul>
    )
}
