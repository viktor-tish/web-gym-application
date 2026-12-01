import {beforeEach, describe, expect, test} from 'vitest'
import {validateTraining, toTrainingInput} from './trainingRules.js'
import {fixToday, trainers, validInput} from '../test/fixtures.js'

function errorsFor(changes, mode = 'create') {
    return validateTraining({...validInput, ...changes}, {trainers, mode})
}

beforeEach(fixToday)

describe('validateTraining', () => {
    test('accepts a valid draft', () => {
        expect(errorsFor({})).toEqual({})
    })

    test('requires a name that is not only spaces', () => {
        expect(errorsFor({name: ''}).name).toBe('Enter a training name.')
        expect(errorsFor({name: '   '}).name).toBe('Enter a training name.')
    })

    test.each([
        ['ab', true],
        ['abc', false],
        ['a'.repeat(100), false],
        ['a'.repeat(101), true],
        ['  ab  ', true],
        ['  abc  ', false],
    ])('name «%s» is invalid: %s', (name, invalid) => {
        expect(Boolean(errorsFor({name}).name)).toBe(invalid)
    })

    test.each([
        ['', 'Enter the duration in minutes.'],
        ['1.5', 'Duration must be a whole number of minutes.'],
        ['abc', 'Duration must be a whole number of minutes.'],
        ['14', 'Duration must be from 15 to 240 minutes.'],
        ['15', undefined],
        ['240', undefined],
        ['241', 'Duration must be from 15 to 240 minutes.'],
    ])('duration «%s» gives %s', (duration, message) => {
        expect(errorsFor({duration}).duration).toBe(message)
    })

    test('limits Yoga trainings to 90 minutes, other types are not limited', () => {
        expect(errorsFor({trainerUsername: 'maria.green', duration: '90'}).duration).toBeUndefined()
        expect(errorsFor({trainerUsername: 'maria.green', duration: '91'}).duration).toBe('Yoga trainings can last up to 90 minutes.')
        expect(errorsFor({trainerUsername: 'alex.powers', duration: '120'}).duration).toBeUndefined()
    })

    test('rejects a past date and accepts today', () => {
        expect(errorsFor({date: ''}).date).toBe('Choose a date.')
        expect(errorsFor({date: '2026-11-30'}).date).toBe('The date cannot be in the past.')
        expect(errorsFor({date: '2026-12-01'}).date).toBeUndefined()
    })

    test('requires a trainer from the trainee list', () => {
        expect(errorsFor({trainerUsername: ''}).trainerUsername).toBe('Choose a trainer on the Trainers page.')
        expect(errorsFor({trainerUsername: 'unknown'}).trainerUsername).toBe('This trainer is not in your list.')
    })

    test('checks only the name in edit mode', () => {
        expect(errorsFor({name: 'ab', date: '2020-01-01', duration: '', trainerUsername: ''}, 'edit')).toEqual({
            name: 'Name must be from 3 to 100 characters.',
        })
    })
})

test('toTrainingInput trims the name and converts duration to a number', () => {
    expect(toTrainingInput({...validInput, name: '  Leg Day  ', duration: '45'})).toEqual({
        trainerUsername: 'alex.powers',
        name: 'Leg Day',
        date: '2026-12-15',
        duration: 45,
    })
})
