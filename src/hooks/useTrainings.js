import {useContext} from 'react'
import {TrainingsContext} from '../context/TrainingsContext.js'

export default function useTrainings() {
    const context = useContext(TrainingsContext)

    if (!context) {
        throw new Error('useTrainings must be used inside TrainingsProvider')
    }

    return context
}
