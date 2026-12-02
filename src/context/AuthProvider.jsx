import {useEffect, useState} from 'react'
import {AuthContext} from './AuthContext.js'
import {authService} from '../services/index.js'
import ServiceError, {toFailure} from '../services/ServiceError.js'
import {clearToken, currentSession, notifyUnauthorized, onUnauthorized, saveToken, toSession} from '../services/session.js'
import {hasErrors} from '../domain/trainingRules.js'
import {toRegistrationInput, validateLogin, validatePasswordChange, validateRegistration} from '../domain/authRules.js'

export default function AuthProvider({children}) {
    const [session, setSession] = useState(currentSession)
    const [notice, setNotice] = useState('')

    useEffect(() => {
        onUnauthorized(() => {
            setSession(null)
            setNotice('Your session has expired. Sign in again.')
        })
        return () => onUnauthorized(() => {})
    }, [])

    useEffect(() => {
        if (!session) {
            return
        }
        const timer = setTimeout(notifyUnauthorized, session.expiresAt - Date.now())
        return () => clearTimeout(timer)
    }, [session])

    async function login(values) {
        const errors = validateLogin(values)
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }

        try {
            const {token} = await authService.login({username: values.username.trim(), password: values.password})
            const next = toSession(token)
            if (!next) {
                throw new ServiceError('UNAUTHORIZED', 'The server returned an invalid token.')
            }
            saveToken(token)
            setSession(next)
            setNotice('')
            return {ok: true, session: next}
        } catch (error) {
            return toFailure(error)
        }
    }

    async function register(values) {
        const errors = validateRegistration(values)
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }

        try {
            const credentials = await authService.register(toRegistrationInput(values))
            return {ok: true, credentials}
        } catch (error) {
            return toFailure(error)
        }
    }

    async function changePassword(values) {
        const errors = validatePasswordChange(values)
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }

        try {
            await authService.changePassword({oldPassword: values.oldPassword, newPassword: values.newPassword})
            return {ok: true}
        } catch (error) {
            return toFailure(error)
        }
    }

    async function logout() {
        await authService.logout().catch(() => undefined)
        clearToken()
        setSession(null)
        setNotice('You have signed out.')
    }

    const value = {session, login, register, changePassword, logout, notice, clearNotice: () => setNotice('')}

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}
