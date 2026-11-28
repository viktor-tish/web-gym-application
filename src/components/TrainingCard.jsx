import './TrainingCard.css'

const TYPE_COLORS = {
  Fitness: '#e74c3c',
  Yoga: '#9b59b6',
  Zumba: '#e67e22',
  Stretching: '#27ae60',
  Resistance: '#2980b9',
}

export default function TrainingCard({ training }) {
  const color = TYPE_COLORS[training.type.name] || '#555'

  return (
    <article className="training-card">
      <div className="training-card-header" style={{ backgroundColor: color }}>
        {training.type.name}
      </div>
      <div className="training-card-body">
        <h3>{training.name}</h3>
        <p>{training.date} · {training.duration} min</p>
        <p>@{training.traineeUsername}</p>
      </div>
    </article>
  )
}
