import {describe, expect, test} from 'vitest'
import {validatePasswordChange} from './authRules.js'

const valid = {oldPassword: 'password123', newPassword: 'newpassword1', confirmPassword: 'newpassword1'}

function errorsFor(changes) {
    return validatePasswordChange({...valid, ...changes})
}

describe('validatePasswordChange', () => {
    test('accepts a valid change', () => {
        expect(errorsFor({})).toEqual({})
    })

    test('requires all fields', () => {
        expect(validatePasswordChange({oldPassword: '', newPassword: '', confirmPassword: ''})).toEqual({
            oldPassword: 'Enter your current password.',
            newPassword: 'Enter a new password.',
            confirmPassword: 'Repeat the new password.',
        })
    })

    test('the new password has at least 10 characters', () => {
        expect(errorsFor({newPassword: '123456789', confirmPassword: '123456789'}).newPassword).toBe('Password must be at least 10 characters.')
        expect(errorsFor({newPassword: '1234567890', confirmPassword: '1234567890'}).newPassword).toBeUndefined()
    })

    test('the new password differs from the current one', () => {
        expect(errorsFor({newPassword: 'password123', confirmPassword: 'password123'}).newPassword)
            .toBe('The new password must differ from the current one.')
    })

    test('the confirmation must match', () => {
        expect(errorsFor({confirmPassword: 'other-password'}).confirmPassword).toBe('Passwords do not match.')
    })
})
