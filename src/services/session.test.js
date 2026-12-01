import {describe, expect, test} from 'vitest'
import {currentSession, saveToken, toSession} from './session.js'
import {makeToken} from '../test/fixtures.js'

describe('toSession', () => {
    test('reads username, role and expiry from the token', () => {
        const token = makeToken({sub: 'john.smith', role: 'TRAINEE'})
        expect(toSession(token)).toMatchObject({token, username: 'john.smith', role: 'TRAINEE'})
    })

    test('rejects an expired token', () => {
        expect(toSession(makeToken({expInSeconds: -1}))).toBeNull()
    })

    test('rejects a malformed token', () => {
        expect(toSession('not-a-token')).toBeNull()
        expect(toSession('a.b.c')).toBeNull()
    })
})

test('currentSession restores the session from sessionStorage', () => {
    expect(currentSession()).toBeNull()
    saveToken(makeToken({sub: 'anna.lee'}))
    expect(currentSession().username).toBe('anna.lee')
})
