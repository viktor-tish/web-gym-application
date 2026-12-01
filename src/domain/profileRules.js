export const PROFILE_NAME_MAX = 50
export const ADDRESS_MAX = 200
export const MIN_AGE = 14

function today() {
    return new Date().toLocaleDateString('sv-SE')
}

function latestBirthDate() {
    const date = new Date()
    date.setFullYear(date.getFullYear() - MIN_AGE)
    return date.toLocaleDateString('sv-SE')
}

function validateName(value, label) {
    const name = value.trim()

    if (!name) {
        return `Enter your ${label}.`
    }
    if (name.length > PROFILE_NAME_MAX) {
        return `${label[0].toUpperCase()}${label.slice(1)} must be at most ${PROFILE_NAME_MAX} characters.`
    }
    return undefined
}

export function validateProfile(values) {
    const errors = {}

    const firstName = validateName(values.firstName, 'first name')
    if (firstName) {
        errors.firstName = firstName
    }

    const lastName = validateName(values.lastName, 'last name')
    if (lastName) {
        errors.lastName = lastName
    }

    if (values.dateOfBirth) {
        if (values.dateOfBirth >= today()) {
            errors.dateOfBirth = 'The date of birth must be in the past.'
        } else if (values.dateOfBirth > latestBirthDate()) {
            errors.dateOfBirth = `You must be at least ${MIN_AGE} years old.`
        }
    }

    if (values.address.trim().length > ADDRESS_MAX) {
        errors.address = `Address must be at most ${ADDRESS_MAX} characters.`
    }

    return errors
}

export function toProfileValues(profile) {
    return {
        firstName: profile.firstName,
        lastName: profile.lastName,
        dateOfBirth: profile.dateOfBirth ?? '',
        address: profile.address ?? '',
        isActive: profile.isActive,
    }
}

export function toProfileInput(values) {
    return {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        dateOfBirth: values.dateOfBirth || null,
        address: values.address.trim() || null,
        isActive: values.isActive,
    }
}
