import {useState} from 'react'
import {TrainingsContext} from './TrainingsContext.js'
import {hasErrors, toTrainingItem, validateTraining} from '../domain/trainingRules.js'
import {trainingDetails} from '../data/trainingDetails.js'
import {trainers} from '../data/trainers.js'
import {currentUsername} from '../data/trainee.js'
import useProfile from '../hooks/useProfile.js'

function createId() {
    return crypto.randomUUID?.() ?? `local-${Date.now()}`
}

export default function TrainingsProvider({children}) {
    const {profile} = useProfile()
    const [stored, setStored] = useState(trainingDetails)
    const [notice, setNotice] = useState('')

    // All trainings belong to the current trainee, so their data comes from the profile
    // and profile changes are immediately visible on the details pages.
    const trainee = {
        username: currentUsername,
        firstName: profile.firstName,
        lastName: profile.lastName,
        isActive: profile.isActive,
        ...(profile.dateOfBirth ? {dateOfBirth: profile.dateOfBirth} : {}),
    }
    const trainings = stored.map((training) => ({...training, trainee}))

    function getById(id) {
        return trainings.find((training) => training.id === id)
    }

    function create(values) {
        const errors = validateTraining(values, {trainers, mode: 'create'})
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }

        const trainer = trainers.find((item) => item.username === values.trainerUsername)
        const training = {
            id: createId(),
            name: values.name.trim(),
            date: values.date,
            type: trainer.specialization,
            duration: Number(values.duration),
            trainer: {...trainer, isActive: true},
            trainee,
        }

        setStored((previous) => [...previous, training])
        setNotice(`Training «${training.name}» was created.`)
        return {ok: true, training}
    }

    function update(id, values) {
        const errors = validateTraining(values, {trainers, mode: 'edit'})
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }
        if (!getById(id)) {
            return {ok: false, errors: {name: 'This training no longer exists.'}}
        }

        const name = values.name.trim()
        setStored((previous) => previous.map((training) =>
            training.id === id ? {...training, name} : training
        ))
        setNotice(`Training «${name}» was updated.`)
        return {ok: true}
    }

    function remove(id) {
        const training = getById(id)
        if (!training) {
            return {ok: false}
        }

        setStored((previous) => previous.filter((item) => item.id !== id))
        setNotice(`Training «${training.name}» was deleted.`)
        return {ok: true}
    }

    const value = {
        trainings,
        items: trainings.map(toTrainingItem),
        getById,
        create,
        update,
        remove,
        notice,
        clearNotice: () => setNotice(''),
    }

    return (
        <TrainingsContext.Provider value={value}>
            {children}
        </TrainingsContext.Provider>
    )
}
