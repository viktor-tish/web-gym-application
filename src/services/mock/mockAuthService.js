import ServiceError from '../ServiceError.js'
import {readDb, writeDb} from './mockDb.js'
import {simulate} from './mockControl.js'
import {requireUsername} from '../session.js'

const SESSION_SECONDS = 60 * 60

function encode(value) {
    return btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function createToken(user) {
    const now = Math.floor(Date.now() / 1000)
    const claims = {sub: user.username, role: user.role, iat: now, exp: now + SESSION_SECONDS, jti: crypto.randomUUID()}
    return `${encode({alg: 'none'})}.${encode(claims)}.mock`
}

function createUsername(db, firstName, lastName) {
    const base = `${firstName}.${lastName}`.toLowerCase().replace(/\s+/g, '')
    const taken = new Set(db.users.map((user) => user.username))
    let username = base
    for (let index = 1; taken.has(username); index += 1) {
        username = `${base}${index}`
    }
    return username
}

function createPassword() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
    return Array.from(crypto.getRandomValues(new Uint32Array(10)), (value) => alphabet[value % alphabet.length]).join('')
}

export const mockAuthService = {
    async login({username, password}) {
        await simulate('login')
        const user = readDb().users.find((item) => item.username === username && item.password === password)
        if (!user) {
            throw new ServiceError('UNAUTHORIZED', 'Invalid username or password.')
        }
        return {token: createToken(user)}
    },

    async register(input) {
        await simulate('register')
        const db = readDb()
        const credentials = {username: createUsername(db, input.firstName, input.lastName), password: createPassword()}
        db.users.push({...credentials, role: 'TRAINEE'})
        db.trainees[credentials.username] = {...input, isActive: true, trainers: []}
        writeDb(db)
        return credentials
    },

    async changePassword({oldPassword, newPassword}) {
        await simulate('changePassword')
        const username = requireUsername()
        const db = readDb()
        const user = db.users.find((item) => item.username === username)
        if (!user || user.password !== oldPassword) {
            throw new ServiceError('UNAUTHORIZED', 'Invalid old password')
        }
        user.password = newPassword
        writeDb(db)
    },

    async logout() {
        await simulate('logout')
    },
}
