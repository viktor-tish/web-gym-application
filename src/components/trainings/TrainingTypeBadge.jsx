import './TrainingTypeBadge.css'

const TYPE_COLORS = {
    Fitness: '#e74c3c',
    Yoga: '#9b59b6',
    Zumba: '#e67e22',
    Stretching: '#27ae60',
    Resistance: '#2980b9',
}

export default function TrainingTypeBadge({type, className = 'type-badge'}) {
    const color = TYPE_COLORS[type.name] || '#555'

    return (
        <div className={className} style={{backgroundColor: color}}>
            {type.name}
        </div>
    )
}
