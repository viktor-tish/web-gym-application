import TrainingCard from './TrainingCard.jsx'

export default function TrainingList({items, deletingId, onDelete}) {
    if (items.length === 0) {
        return <p className="empty-message">No trainings added yet.</p>
    }

    return (
        <ul className="card-grid">
            {items.map((training) => (
                <li key={training.id}>
                    <TrainingCard training={training} deleting={training.id === deletingId} onDelete={onDelete}/>
                </li>
            ))}
        </ul>
    )
}
