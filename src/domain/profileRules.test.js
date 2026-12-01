import {beforeEach, describe, expect, test} from 'vitest'
import {validateProfile, toProfileInput} from './profileRules.js'
import {fixToday} from '../test/fixtures.js'

const valid = {firstName: 'John', lastName: 'Smith', dateOfBirth: '', address: '', isActive: true}

function errorsFor(changes) {
    return validateProfile({...valid, ...changes})
}

beforeEach(fixToday)

describe('validateProfile', () => {
    test('accepts a profile without optional fields', () => {
        expect(errorsFor({})).toEqual({})
    })

    test('requires first and last name up to 50 characters', () => {
        expect(errorsFor({firstName: '  '}).firstName).toBe('Enter your first name.')
        expect(errorsFor({lastName: 'a'.repeat(50)}).lastName).toBeUndefined()
        expect(errorsFor({lastName: 'a'.repeat(51)}).lastName).toBe('Last name must be at most 50 characters.')
    })

    test('requires the trainee to be at least 14 years old', () => {
        expect(errorsFor({dateOfBirth: '2012-12-01'}).dateOfBirth).toBeUndefined()
        expect(errorsFor({dateOfBirth: '2012-12-02'}).dateOfBirth).toBe('You must be at least 14 years old.')
        expect(errorsFor({dateOfBirth: '2026-12-01'}).dateOfBirth).toBe('The date of birth must be in the past.')
    })

    test('limits the address to 200 characters', () => {
        expect(errorsFor({address: 'a'.repeat(200)}).address).toBeUndefined()
        expect(errorsFor({address: 'a'.repeat(201)}).address).toBe('Address must be at most 200 characters.')
    })
})

test('toProfileInput trims values and turns empty optional fields into null', () => {
    expect(toProfileInput({...valid, firstName: ' John ', address: '   '})).toEqual({
        firstName: 'John',
        lastName: 'Smith',
        dateOfBirth: null,
        address: null,
        isActive: true,
    })
})
