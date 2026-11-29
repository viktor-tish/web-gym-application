import {useState} from 'react'

export default function useTrainingFilters(items) {
    const [query, setQuery] = useState('')
    const [onlyUpcoming, setOnlyUpcoming] = useState(false)

    const today = new Date().toLocaleDateString('sv-SE')
    const normalizedQuery = query.trim().toLowerCase()

    const visible = items.filter((training) =>
        training.name.toLowerCase().includes(normalizedQuery)
        && (!onlyUpcoming || training.date >= today)
    )

    function reset() {
        setQuery('')
        setOnlyUpcoming(false)
    }

    return {query, setQuery, onlyUpcoming, setOnlyUpcoming, visible, reset}
}
