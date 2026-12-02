import ServiceError from '../ServiceError.js'
import {apiBaseUrl} from '../../config.js'
import {notifyUnauthorized, readToken} from '../session.js'

const codes = {400: 'VALIDATION', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 404: 'NOT_FOUND', 409: 'CONFLICT'}

async function toServiceError(response) {
    const body = await response.json().catch(() => ({}))
    const fieldErrors = Object.fromEntries((body.validationErrors ?? []).map((item) => [item.field, item.message]))
    const code = codes[response.status] ?? 'SERVER'
    return new ServiceError(code, body.message || `The server responded with status ${response.status}.`, fieldErrors)
}

export async function request(path, {method = 'GET', body, signal, auth = true, keepSession = false} = {}) {
    const headers = {Accept: 'application/json'}
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
    }
    const token = readToken()
    if (auth && token) {
        headers.Authorization = `Bearer ${token}`
    }

    let response
    try {
        response = await fetch(`${apiBaseUrl}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            signal,
        })
    } catch (error) {
        if (error.name === 'AbortError') {
            throw error
        }
        throw new ServiceError('NETWORK', 'The server is unavailable. Check the connection and try again.')
    }

    if (!response.ok) {
        const error = await toServiceError(response)
        if (auth && !keepSession && response.status === 401) {
            notifyUnauthorized()
        }
        throw error
    }

    return readBody(response);
}

async function readBody(response) {
    if (response.status === 204) {
        return undefined
    }

    const text = await response.text()
    if (!text) {
        return undefined
    }

    try {
        return JSON.parse(text)
    } catch {
        throw new ServiceError('SERVER', 'The server returned an unreadable response.')
    }
}
