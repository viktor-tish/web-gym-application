import {Link} from 'react-router'
import useSelectedTrainer from '../../hooks/useSelectedTrainer.js'

export default function SelectedTrainerStatus() {
    const {selectedUsername} = useSelectedTrainer()

    if (!selectedUsername) {
        return <p className="selected-trainer-status">No trainer selected</p>
    }

    return (
        <p className="selected-trainer-status">
            Selected trainer: @{selectedUsername} ·{' '}
            <Link to={`/trainings/new?trainer=${selectedUsername}`}>Plan training</Link>
        </p>
    )
}
