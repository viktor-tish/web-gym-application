import {readDb, writeDb} from './mockDb.js'
import {simulate} from './mockControl.js'
import ServiceError from '../ServiceError.js'
import {requireSession, requireUsername} from '../session.js'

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

function toTrainerProfile(db, username) {
    const trainer = db.trainers.find((item) => item.username === username)
    const trainees = Object.entries(db.trainees)
        .filter(([, trainee]) => trainee.trainers.includes(username))
        .map(([traineeUsername, trainee]) => ({username: traineeUsername, firstName: trainee.firstName, lastName: trainee.lastName}))
    return {
        firstName: trainer.firstName,
        lastName: trainer.lastName,
        specialization: trainer.specialization,
        isActive: trainer.isActive,
        trainees,
    }
}

export const mockProfileService = {
    async get({signal} = {}) {
        await simulate('getProfile', signal)
        const session = requireSession()
        const db = readDb()
        return session.role === 'TRAINER' ? toTrainerProfile(db, session.username) : toProfile(db, session.username)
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
