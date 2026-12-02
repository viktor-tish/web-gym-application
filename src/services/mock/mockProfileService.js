import {readDb, writeDb} from './mockDb.js'
import {simulate} from './mockControl.js'
import ServiceError from '../ServiceError.js'
import {requireUsername} from '../session.js'

function toTrainerItem({username, firstName, lastName, specialization}) {
    return {username, firstName, lastName, specialization}
}

function toProfile(db, username) {
    const {trainers, ...profile} = db.trainees[username]
    return {
        ...profile,
        trainers: trainers.map((trainerUsername) => toTrainerItem(db.trainers.find((item) => item.username === trainerUsername))),
    }
}

export const mockProfileService = {
    async get({signal} = {}) {
        await simulate('getProfile', signal)
        return toProfile(readDb(), requireUsername())
    },

    async update(input) {
        await simulate('updateProfile')
        const username = requireUsername()
        const db = readDb()
        db.trainees[username] = {...db.trainees[username], ...input}
        writeDb(db)
        return {username, ...toProfile(db, username)}
    },

    async setTrainers(usernames) {
        await simulate('setTrainers')
        const username = requireUsername()
        const db = readDb()
        if (usernames.length === 0) {
            throw new ServiceError('VALIDATION', 'Trainers username list is mandatory')
        }
        const unknown = usernames.find((item) => !db.trainers.some((trainer) => trainer.username === item && trainer.isActive))
        if (unknown) {
            throw new ServiceError('NOT_FOUND', `Trainer not found with username: ${unknown}`)
        }
        db.trainees[username].trainers = [...new Set(usernames)]
        writeDb(db)
        return toProfile(db, username).trainers
    },

    async getNotAssignedTrainers({signal} = {}) {
        await simulate('getNotAssignedTrainers', signal)
        const db = readDb()
        const assigned = db.trainees[requireUsername()].trainers
        return db.trainers
            .filter((trainer) => trainer.isActive && !assigned.includes(trainer.username))
            .map(toTrainerItem)
    },
}
