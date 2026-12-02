import {trainers} from '../../data/trainers.js'
import {notAssignedTrainers} from '../../data/notAssignedTrainers.js'
import {trainingDetails} from '../../data/trainingDetails.js'
import {trainee} from '../../data/trainee.js'

const DB_KEY = 'gymapp.mock.db'

function trainerUsers() {
    return [...trainers, ...notAssignedTrainers].map(({username}) => ({username, password: 'password123', role: 'TRAINER'}))
}

function withTrainerUsers(db) {
    const known = new Set(db.users.map((user) => user.username))
    db.users.push(...trainerUsers().filter((user) => !known.has(user.username)))
    return db
}

function seed() {
    return {
        users: [{username: 'john.smith', password: 'password123', role: 'TRAINEE'}, ...trainerUsers()],
        trainees: {
            'john.smith': {
                firstName: trainee.firstName,
                lastName: trainee.lastName,
                dateOfBirth: trainee.dateOfBirth,
                address: trainee.address,
                isActive: trainee.isActive,
                trainers: trainers.map((trainer) => trainer.username),
            },
        },
        trainers: [...trainers, ...notAssignedTrainers].map((trainer) => ({...trainer, isActive: true})),
        trainings: trainingDetails.map((training) => ({
            id: training.id,
            name: training.name,
            date: training.date,
            duration: training.duration,
            trainerUsername: training.trainer.username,
            traineeUsername: training.trainee.username,
        })),
    }
}

let memory = null

export function readDb() {
    if (!memory) {
        try {
            memory = withTrainerUsers(JSON.parse(localStorage.getItem(DB_KEY)) ?? seed())
        } catch {
            memory = seed()
        }
    }
    return structuredClone(memory)
}

export function writeDb(db) {
    memory = structuredClone(db)
    try {
        localStorage.setItem(DB_KEY, JSON.stringify(db))
    } catch {
        return
    }
}

export function resetDb() {
    writeDb(seed())
}
