import {useState} from 'react'
import {SelectedTrainerContext} from './SelectedTrainerContext.js'

export default function SelectedTrainerProvider({children}) {
    const [selectedUsername, setSelectedUsername] = useState(null)

    const value = {
        selectedUsername,
        selectTrainer: setSelectedUsername,
        clearSelection: () => setSelectedUsername(null),
    }

    return (
        <SelectedTrainerContext.Provider value={value}>
            {children}
        </SelectedTrainerContext.Provider>
    )
}
