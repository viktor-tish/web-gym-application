import {useSearchParams} from 'react-router'

export const SORT_OPTIONS = [
    {value: 'date', label: 'Date: earliest first'},
    {value: 'date-desc', label: 'Date: latest first'},
    {value: 'duration', label: 'Duration: shortest first'},
    {value: 'duration-desc', label: 'Duration: longest first'},
]

const comparators = {
    'date': (a, b) => a.date.localeCompare(b.date),
    'date-desc': (a, b) => b.date.localeCompare(a.date),
    'duration': (a, b) => a.duration - b.duration,
    'duration-desc': (a, b) => b.duration - a.duration,
}

export default function useTrainingFilters(items) {
    const [searchParams, setSearchParams] = useSearchParams()

    const query = searchParams.get('q') ?? ''
    const onlyUpcoming = searchParams.get('upcoming') === '1'
    const typeId = searchParams.get('type') ?? ''
    const sortParam = searchParams.get('sort')
    const sort = comparators[sortParam] ? sortParam : 'date'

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

    const visible = items
        .filter((training) =>
            training.name.toLowerCase().includes(normalizedQuery)
            && (!onlyUpcoming || training.date >= today)
            && (!typeId || training.type.id === typeId)
        )
        .sort(comparators[sort])

    return {
        query,
        setQuery: (value) => updateParam('q', value, true),
        onlyUpcoming,
        setOnlyUpcoming: (checked) => updateParam('upcoming', checked ? '1' : '', false),
        typeId,
        setTypeId: (value) => updateParam('type', value, false),
        sort,
        setSort: (value) => updateParam('sort', value === 'date' ? '' : value, false),
        visible,
        reset: () => setSearchParams({}),
    }
}
