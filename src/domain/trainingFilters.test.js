import {describe, expect, test} from 'vitest'
import {filterTrainings} from './trainingFilters.js'
import {items, TODAY} from '../test/fixtures.js'

const defaults = {query: '', typeId: '', onlyUpcoming: false, sort: 'date'}

function names(params) {
    return filterTrainings(items, {...defaults, ...params}, TODAY).map((item) => item.name)
}

describe('filterTrainings', () => {
    test('searches by name ignoring case and surrounding spaces', () => {
        expect(names({query: '  YOGA '})).toEqual(['Evening Yoga'])
    })

    test('filters by type and upcoming date together', () => {
        expect(names({typeId: 'type-fitness'})).toEqual(['Morning Run', 'Strength Session'])
        expect(names({typeId: 'type-fitness', onlyUpcoming: true})).toEqual(['Strength Session'])
    })

    test.each([
        ['date', ['Morning Run', 'Evening Yoga', 'Strength Session']],
        ['date-desc', ['Strength Session', 'Evening Yoga', 'Morning Run']],
        ['duration', ['Evening Yoga', 'Morning Run', 'Strength Session']],
        ['duration-desc', ['Strength Session', 'Morning Run', 'Evening Yoga']],
        ['unknown', ['Morning Run', 'Evening Yoga', 'Strength Session']],
    ])('sorts by %s', (sort, expected) => {
        expect(names({sort})).toEqual(expected)
    })

    test('returns an empty list when nothing matches', () => {
        expect(names({query: 'boxing'})).toEqual([])
    })

    test('does not change the source collection', () => {
        const before = items.map((item) => item.id)
        filterTrainings(items, {...defaults, sort: 'date-desc'}, TODAY)
        expect(items.map((item) => item.id)).toEqual(before)
    })
})
