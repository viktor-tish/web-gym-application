import './TrainingStatus.css'
import {todayIso} from '../../domain/date.js'

export default function TrainingStatus({date}) {
    const isPast = date < todayIso()

    return (
        <span className={isPast ? 'status status-past' : 'status status-upcoming'}>
      {isPast ? 'Past' : 'Upcoming'}
    </span>
    )
}
