import TrainerCard from './TrainerCard.jsx'

export default function TrainerList({items}) {
    if (items.length === 0) {
        return <p className="empty-message">No trainers assigned yet.</p>
    }

    return (
        <ul className="card-grid">
            {items.map((trainer) => (
                <li key={trainer.username}>
                    <TrainerCard trainer={trainer}/>
                </li>
            ))}
        </ul>
    )
}
