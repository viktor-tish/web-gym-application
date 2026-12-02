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

export const emptyPasswordChange = {oldPassword: '', newPassword: '', confirmPassword: ''}

export function validatePasswordChange(values) {
    const errors = {}

    if (!values.oldPassword) {
        errors.oldPassword = 'Enter your current password.'
    }

    if (!values.newPassword) {
        errors.newPassword = 'Enter a new password.'
    } else if (values.newPassword.length < PASSWORD_MIN) {
        errors.newPassword = `Password must be at least ${PASSWORD_MIN} characters.`
    } else if (values.newPassword === values.oldPassword) {
        errors.newPassword = 'The new password must differ from the current one.'
    }

    if (!values.confirmPassword) {
        errors.confirmPassword = 'Repeat the new password.'
    } else if (values.confirmPassword !== values.newPassword) {
        errors.confirmPassword = 'Passwords do not match.'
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
