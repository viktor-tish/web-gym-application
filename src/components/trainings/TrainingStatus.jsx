import './TrainingStatus.css'

export default function TrainingStatus({date}) {
    const today = new Date().toLocaleDateString('sv-SE')
    const isPast = date < today

    return (
        <span className={isPast ? 'status status-past' : 'status status-upcoming'}>
      {isPast ? 'Past' : 'Upcoming'}
    </span>
    )
}
