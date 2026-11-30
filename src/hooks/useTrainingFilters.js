import {useSearchParams} from 'react-router'

export default function useTrainingFilters(items) {
    const [searchParams, setSearchParams] = useSearchParams()

    const query = searchParams.get('q') ?? ''
    const onlyUpcoming = searchParams.get('upcoming') === '1'

    function updateParam(name, value, replace) {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous)
            if (value) {
                next.set(name, value)
            } else {
                next.delete(name)
            }
            return next
        }, {replace})
    }

    const today = new Date().toLocaleDateString('sv-SE')
    const normalizedQuery = query.trim().toLowerCase()

    const visible = items.filter((training) =>
        training.name.toLowerCase().includes(normalizedQuery)
        && (!onlyUpcoming || training.date >= today)
    )

    return {
        query,
        setQuery: (value) => updateParam('q', value, true),
        onlyUpcoming,
        setOnlyUpcoming: (checked) => updateParam('upcoming', checked ? '1' : '', false),
        visible,
        reset: () => setSearchParams({}),
    }
}
