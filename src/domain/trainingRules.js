export const NAME_MIN = 3
export const NAME_MAX = 100
export const DURATION_MIN = 15
export const DURATION_MAX = 240
export const SHORT_TYPES = ['Yoga', 'Stretching']
export const SHORT_TYPE_MAX = 90

export const emptyTraining = {trainerUsername: '', name: '', date: '', duration: ''}

function today() {
    return new Date().toLocaleDateString('sv-SE')
}

export function validateTraining(values, {trainers, mode}) {
    const errors = {}
    const name = values.name.trim()

    if (!name) {
        errors.name = 'Enter a training name.'
    } else if (name.length < NAME_MIN || name.length > NAME_MAX) {
        errors.name = `Name must be from ${NAME_MIN} to ${NAME_MAX} characters.`
    }

    if (mode === 'edit') {
        return errors
    }

    const trainer = trainers.find((item) => item.username === values.trainerUsername)

    if (!values.trainerUsername) {
        errors.trainerUsername = 'Choose a trainer on the Trainers page.'
    } else if (!trainer) {
        errors.trainerUsername = 'This trainer is not in your list.'
    }

    if (!values.date) {
        errors.date = 'Choose a date.'
    } else if (values.date < today()) {
        errors.date = 'The date cannot be in the past.'
    }

    const duration = values.duration.trim()

    if (!duration) {
        errors.duration = 'Enter the duration in minutes.'
    } else if (!/^\d+$/.test(duration)) {
        errors.duration = 'Duration must be a whole number of minutes.'
    } else if (Number(duration) < DURATION_MIN || Number(duration) > DURATION_MAX) {
        errors.duration = `Duration must be from ${DURATION_MIN} to ${DURATION_MAX} minutes.`
    } else if (trainer && SHORT_TYPES.includes(trainer.specialization.name) && Number(duration) > SHORT_TYPE_MAX) {
        errors.duration = `${trainer.specialization.name} trainings can last up to ${SHORT_TYPE_MAX} minutes.`
    }

    return errors
}

export function hasErrors(errors) {
    return Object.keys(errors).length > 0
}

export function toTrainingItem(training) {
    return {
        id: training.id,
        name: training.name,
        date: training.date,
        type: training.type,
        duration: training.duration,
        trainerUsername: training.trainer.username,
    }
}

export function confirmDeleteTraining(training) {
    return window.confirm(`Delete training «${training.name}» on ${training.date}?`)
}

export function toTrainingInput(values) {
    return {
        trainerUsername: values.trainerUsername,
        name: values.name.trim(),
        date: values.date,
        duration: Number(values.duration),
    }
}
