import ServiceError from '../ServiceError.js'
import {readDb, writeDb} from './mockDb.js'
import {simulate} from './mockControl.js'
import {requireSession, requireUsername} from '../session.js'

function toDetails(db, row) {
    const trainer = db.trainers.find((item) => item.username === row.trainerUsername)
    const trainee = db.trainees[row.traineeUsername]
    return {
        id: row.id,
        name: row.name,
        date: row.date,
        type: trainer.specialization,
        duration: row.duration,
        trainer,
        trainee: {
            username: row.traineeUsername,
            firstName: trainee.firstName,
            lastName: trainee.lastName,
            isActive: trainee.isActive,
            dateOfBirth: trainee.dateOfBirth || null,
        },
    }
}

function isOwn(row, session) {
    return session.role === 'TRAINER' ? row.trainerUsername === session.username : row.traineeUsername === session.username
}

function findOwn(db, id, session) {
    const row = db.trainings.find((item) => item.id === id && isOwn(item, session))
    if (!row) {
        throw new ServiceError('NOT_FOUND', 'The training was not found.')
    }
    return row
}

export const mockTrainingService = {
    async getAll({signal} = {}) {
        await simulate('getAll', signal)
        const session = requireSession()
        const db = readDb()
        return db.trainings
            .filter((row) => isOwn(row, session))
            .map((row) => ({
                id: row.id,
                name: row.name,
                date: row.date,
                type: db.trainers.find((item) => item.username === row.trainerUsername).specialization,
                duration: row.duration,
                ...(session.role === 'TRAINER' ? {traineeUsername: row.traineeUsername} : {trainerUsername: row.trainerUsername}),
            }))
    },

    async getById(id, {signal} = {}) {
        await simulate('getById', signal)
        const db = readDb()
        return toDetails(db, findOwn(db, id, requireSession()))
    },

    async create(input) {
        await simulate('create')
        const username = requireUsername()
        const db = readDb()
        if (!db.trainees[username].trainers.includes(input.trainerUsername)) {
            throw new ServiceError('VALIDATION', 'The trainer is not assigned to you.', {trainerUsername: 'Choose one of your trainers.'})
        }
        const row = {id: crypto.randomUUID(), ...input, traineeUsername: username}
        db.trainings.push(row)
        writeDb(db)
        return toDetails(db, row)
    },

    async update(id, input) {
        await simulate('update')
        const db = readDb()
        const row = findOwn(db, id, requireSession())
        row.name = input.name
        writeDb(db)
        return toDetails(db, row)
    },

    async delete(id) {
        await simulate('delete')
        const db = readDb()
        findOwn(db, id, requireSession())
        db.trainings = db.trainings.filter((item) => item.id !== id)
        writeDb(db)
    },

    canDelete() {
        return true
    },
}
