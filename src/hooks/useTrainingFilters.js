import {useSearchParams} from 'react-router'
import {filterTrainings, toSort} from '../domain/trainingFilters.js'
import {todayIso} from '../domain/date.js'

export default function useTrainingFilters(items) {
    const [searchParams, setSearchParams] = useSearchParams()

    const query = searchParams.get('q') ?? ''
    const onlyUpcoming = searchParams.get('upcoming') === '1'
    const typeId = searchParams.get('type') ?? ''
    const sort = toSort(searchParams.get('sort'))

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

    const visible = filterTrainings(items, {query, typeId, onlyUpcoming, sort}, todayIso())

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
