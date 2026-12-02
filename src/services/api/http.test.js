import {beforeEach, describe, expect, test, vi} from 'vitest'
import {request} from './http.js'
import {onUnauthorized, readToken, saveToken} from '../session.js'
import ServiceError from '../ServiceError.js'

function respond(status, body) {
    return {
        ok: status >= 200 && status < 300,
        status,
        json: vi.fn(async () => {
            if (body === undefined) {
                throw new SyntaxError('Unexpected end of JSON input')
            }
            return body
        }),
        text: vi.fn(async () => body === undefined ? '' : JSON.stringify(body)),
    }
}

function stubFetch(response) {
    const fetchMock = vi.fn().mockResolvedValue(response)
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
}

async function failureOf(promise) {
    try {
        await promise
    } catch (error) {
        return error
    }
    throw new Error('The request was expected to fail.')
}

beforeEach(() => {
    onUnauthorized(() => {})
})

describe('request', () => {
    test('returns the response body on 200', async () => {
        stubFetch(respond(200, {id: 't1'}))
        await expect(request('/trainings/t1')).resolves.toEqual({id: 't1'})
    })

    test('sends the bearer token when a token exists', async () => {
        saveToken('abc.def.ghi')
        const fetchMock = stubFetch(respond(200, {}))
        await request('/trainings')
        expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc.def.ghi')
    })

    test('does not send Authorization without a token', async () => {
        const fetchMock = stubFetch(respond(200, {}))
        await request('/trainings')
        expect(fetchMock.mock.calls[0][1].headers).not.toHaveProperty('Authorization')
    })

    test('does not send Authorization for a request marked as public', async () => {
        saveToken('abc.def.ghi')
        const fetchMock = stubFetch(respond(200, {}))
        await request('/auth/login', {method: 'POST', body: {username: 'a'}, auth: false})
        expect(fetchMock.mock.calls[0][1].headers).not.toHaveProperty('Authorization')
    })

    test('serializes the body as JSON with a content type', async () => {
        const fetchMock = stubFetch(respond(200, {}))
        await request('/trainings', {method: 'POST', body: {name: 'Leg Day'}})
        const options = fetchMock.mock.calls[0][1]
        expect(options.method).toBe('POST')
        expect(options.body).toBe('{"name":"Leg Day"}')
        expect(options.headers['Content-Type']).toBe('application/json')
    })

    test('an empty or unreadable successful body is handled safely', async () => {
        const empty = respond(200)
        stubFetch(empty)
        await expect(request('/trainings')).resolves.toBeUndefined()

        const broken = respond(200, {})
        broken.text.mockResolvedValue('<html>')
        stubFetch(broken)
        const error = await failureOf(request('/trainings'))
        expect(error).toBeInstanceOf(ServiceError)
        expect(error.code).toBe('SERVER')
    })

    test('returns undefined on 204 without reading the body', async () => {
        const response = respond(204)
        stubFetch(response)
        await expect(request('/trainings/t1', {method: 'DELETE'})).resolves.toBeUndefined()
        expect(response.text).not.toHaveBeenCalled()
    })
})

describe('request errors', () => {
    test('400 with validationErrors becomes VALIDATION with field errors', async () => {
        stubFetch(respond(400, {
            message: 'Validation failed',
            validationErrors: [{field: 'name', message: 'Name is too short'}, {field: 'date', message: 'Past date'}],
        }))
        const error = await failureOf(request('/trainings', {method: 'POST', body: {}}))
        expect(error).toBeInstanceOf(ServiceError)
        expect(error.code).toBe('VALIDATION')
        expect(error.message).toBe('Validation failed')
        expect(error.fieldErrors).toEqual({name: 'Name is too short', date: 'Past date'})
    })

    test('404 becomes NOT_FOUND', async () => {
        stubFetch(respond(404, {message: 'Training not found'}))
        const error = await failureOf(request('/trainings/x'))
        expect(error.code).toBe('NOT_FOUND')
    })

    test('500 without a body becomes SERVER with a status message', async () => {
        stubFetch(respond(500))
        const error = await failureOf(request('/trainings'))
        expect(error.code).toBe('SERVER')
        expect(error.message).toContain('500')
        expect(error.fieldErrors).toEqual({})
    })

    test('a network failure becomes NETWORK', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
        const error = await failureOf(request('/trainings'))
        expect(error).toBeInstanceOf(ServiceError)
        expect(error.code).toBe('NETWORK')
    })

    test('AbortError is passed on unchanged', async () => {
        const abortError = new DOMException('The request was aborted.', 'AbortError')
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError))
        const error = await failureOf(request('/trainings'))
        expect(error).toBe(abortError)
    })
})

describe('request 401 handling', () => {
    test('clears the token and notifies the session handler on a protected request', async () => {
        const handler = vi.fn()
        onUnauthorized(handler)
        saveToken('abc.def.ghi')
        stubFetch(respond(401, {message: 'Token expired'}))

        const error = await failureOf(request('/trainings'))

        expect(error.code).toBe('UNAUTHORIZED')
        expect(readToken()).toBeNull()
        expect(handler).toHaveBeenCalledTimes(1)
    })

    test('a request with keepSession gets 401 without ending the session', async () => {
        const handler = vi.fn()
        onUnauthorized(handler)
        saveToken('valid')
        const fetchMock = stubFetch(respond(401, {message: 'Invalid old password'}))

        const error = await failureOf(request('/auth/change-password', {method: 'POST', body: {}, keepSession: true}))

        expect(error.code).toBe('UNAUTHORIZED')
        expect(error.message).toBe('Invalid old password')
        expect(handler).not.toHaveBeenCalled()
        expect(readToken()).toBe('valid')
        expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer valid')
    })

    test('a public request that gets 401 keeps the session and does not notify', async () => {
        const handler = vi.fn()
        onUnauthorized(handler)
        saveToken('abc.def.ghi')
        stubFetch(respond(401, {message: 'Bad credentials'}))

        const error = await failureOf(request('/auth/login', {method: 'POST', body: {}, auth: false}))

        expect(error.code).toBe('UNAUTHORIZED')
        expect(readToken()).toBe('abc.def.ghi')
        expect(handler).not.toHaveBeenCalled()
    })
})
