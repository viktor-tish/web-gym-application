import {vi} from 'vitest'

export const TODAY = '2026-12-01'

export function fixToday() {
    vi.useFakeTimers({toFake: ['Date']})
    vi.setSystemTime(new Date(2026, 11, 1, 12, 0, 0))
}

export const fitness = {id: 'type-fitness', name: 'Fitness'}
export const yoga = {id: 'type-yoga', name: 'Yoga'}

export const trainers = [
    {username: 'alex.powers', firstName: 'Alex', lastName: 'Powers', specialization: fitness},
    {username: 'maria.green', firstName: 'Maria', lastName: 'Green', specialization: yoga},
]

export const items = [
    {id: 't1', name: 'Morning Run', date: '2026-11-20', type: fitness, duration: 60, trainerUsername: 'alex.powers'},
    {id: 't2', name: 'Evening Yoga', date: '2026-12-05', type: yoga, duration: 45, trainerUsername: 'maria.green'},
    {id: 't3', name: 'Strength Session', date: '2026-12-10', type: fitness, duration: 90, trainerUsername: 'alex.powers'},
]

export const trainee = {
    username: 'john.smith',
    firstName: 'John',
    lastName: 'Smith',
    dateOfBirth: '1998-04-12',
    address: 'Kyiv',
    isActive: true,
}

export function toDetails(item, overrides = {}) {
    const trainer = trainers.find((entry) => entry.username === item.trainerUsername)
    return {
        id: item.id,
        name: item.name,
        date: item.date,
        type: item.type,
        duration: item.duration,
        trainer: {...trainer, isActive: true},
        trainee: {username: trainee.username, firstName: trainee.firstName, lastName: trainee.lastName, isActive: true},
        ...overrides,
    }
}

export const profile = {...trainee, trainers}

export const validInput = {trainerUsername: 'alex.powers', name: 'Leg Day', date: '2026-12-15', duration: '60'}

function encode(value) {
    return btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function makeToken({sub = 'john.smith', role = 'TRAINEE', expInSeconds = 3600} = {}) {
    const now = Math.floor(Date.now() / 1000)
    return `${encode({alg: 'HS256'})}.${encode({sub, role, iat: now, exp: now + expInSeconds, jti: 'test'})}.test`
}
