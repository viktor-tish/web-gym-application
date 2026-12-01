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

export function toSort(value) {
    return comparators[value] ? value : 'date'
}

export function filterTrainings(items, {query, typeId, onlyUpcoming, sort}, today) {
    const normalizedQuery = query.trim().toLowerCase()

    return items
        .filter((training) =>
            training.name.toLowerCase().includes(normalizedQuery)
            && (!onlyUpcoming || training.date >= today)
            && (!typeId || training.type.id === typeId)
        )
        .sort(comparators[toSort(sort)])
}
