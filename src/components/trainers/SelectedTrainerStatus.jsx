import useSelectedTrainer from '../../hooks/useSelectedTrainer.js'

export default function SelectedTrainerStatus() {
    const {selectedUsername} = useSelectedTrainer()

    return (
        <p className="selected-trainer-status">
            {selectedUsername ? `Selected trainer: @${selectedUsername}` : 'No trainer selected'}
        </p>
    )
}
