import ServiceError from './ServiceError.js'

const TOKEN_KEY = 'gymapp.token'
let unauthorizedHandler = () => {}

function decode(token) {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload))
}

export function readToken() {
    try {
        return sessionStorage.getItem(TOKEN_KEY)
    } catch {
        return null
    }
}

export function saveToken(token) {
    try {
        sessionStorage.setItem(TOKEN_KEY, token)
    } catch {
        return
    }
}

export function clearToken() {
    try {
        sessionStorage.removeItem(TOKEN_KEY)
    } catch {
        return
    }
}

export function toSession(token) {
    try {
        const claims = decode(token)
        if (claims.exp * 1000 <= Date.now()) {
            return null
        }
        return {token, username: claims.sub, role: claims.role, expiresAt: claims.exp * 1000}
    } catch {
        return null
    }
}

export function currentSession() {
    const token = readToken()
    return token ? toSession(token) : null
}

export function onUnauthorized(handler) {
    unauthorizedHandler = handler
}

export function notifyUnauthorized() {
    clearToken()
    unauthorizedHandler()
}

export function requireSession() {
    const session = currentSession()
    if (!session) {
        notifyUnauthorized()
        throw new ServiceError('UNAUTHORIZED', 'Your session has expired. Sign in again.')
    }
    return session
}

export function requireUsername() {
    return requireSession().username
}
