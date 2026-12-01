import {validateProfile} from './profileRules.js'

export const PASSWORD_MIN = 10

export const emptyLogin = {username: '', password: ''}
export const emptyRegistration = {firstName: '', lastName: '', dateOfBirth: '', address: ''}

export function validateLogin(values) {
    const errors = {}

    if (!values.username.trim()) {
        errors.username = 'Enter your username.'
    }

    if (!values.password) {
        errors.password = 'Enter your password.'
    } else if (values.password.length < PASSWORD_MIN) {
        errors.password = `Password must be at least ${PASSWORD_MIN} characters.`
    }

    return errors
}

export function validateRegistration(values) {
    return validateProfile(values)
}

export function toRegistrationInput(values) {
    return {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        dateOfBirth: values.dateOfBirth || null,
        address: values.address.trim() || null,
    }
}
