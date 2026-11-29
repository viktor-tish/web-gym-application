import {useContext} from 'react'
import {SelectedTrainerContext} from '../context/SelectedTrainerContext.js'

export default function useSelectedTrainer() {
    const context = useContext(SelectedTrainerContext)

    if (!context) {
        throw new Error('useSelectedTrainer must be used inside SelectedTrainerProvider')
    }

    return context
}
