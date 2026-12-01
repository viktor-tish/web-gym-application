import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'
import {mockControls, simulate} from './mockControl.js'

beforeEach(() => {
    vi.useFakeTimers()
    mockControls.setDelay(100)
})

afterEach(() => {
    vi.useRealTimers()
})

async function outcomeOf(promise) {
    return promise.then(() => 'ok', (error) => error)
}

describe('simulate', () => {
    test('waits for the configured delay', async () => {
        const done = vi.fn()
        const call = simulate('getAll').then(done)

        await vi.advanceTimersByTimeAsync(99)
        expect(done).not.toHaveBeenCalled()

        await vi.advanceTimersByTimeAsync(1)
        await call
        expect(done).toHaveBeenCalled()
    })

    test('failNext makes the next completed call fail with SERVER', async () => {
        mockControls.failNext('create')
        const outcome = outcomeOf(simulate('create'))
        await vi.advanceTimersByTimeAsync(100)

        const error = await outcome
        expect(error.code).toBe('SERVER')
        expect(error.message).toContain('create')
    })

    test('failNext fails one call only', async () => {
        mockControls.failNext('create')

        const first = outcomeOf(simulate('create'))
        await vi.advanceTimersByTimeAsync(100)
        expect((await first).code).toBe('SERVER')

        const second = outcomeOf(simulate('create'))
        await vi.advanceTimersByTimeAsync(100)
        expect(await second).toBe('ok')
    })

    test('failNext applies only to the named operation', async () => {
        mockControls.failNext('delete')
        const outcome = outcomeOf(simulate('getAll'))
        await vi.advanceTimersByTimeAsync(100)
        expect(await outcome).toBe('ok')
    })

    test('a call cancelled during the delay does not consume failNext', async () => {
        mockControls.failNext('getAll')

        const controller = new AbortController()
        const cancelled = outcomeOf(simulate('getAll', controller.signal))
        await vi.advanceTimersByTimeAsync(50)
        controller.abort()
        expect((await cancelled).name).toBe('AbortError')

        const next = outcomeOf(simulate('getAll'))
        await vi.advanceTimersByTimeAsync(100)
        const error = await next
        expect(error.code).toBe('SERVER')
    })

    test('a call aborted before it starts rejects at once', async () => {
        const controller = new AbortController()
        controller.abort()
        const error = await outcomeOf(simulate('getAll', controller.signal))
        expect(error.name).toBe('AbortError')
    })

    test('slowNext changes the delay of one call only', async () => {
        mockControls.slowNext(1000)

        const slow = vi.fn()
        const slowCall = simulate('getAll').then(slow)
        await vi.advanceTimersByTimeAsync(999)
        expect(slow).not.toHaveBeenCalled()
        await vi.advanceTimersByTimeAsync(1)
        await slowCall
        expect(slow).toHaveBeenCalled()

        const fast = vi.fn()
        const fastCall = simulate('getAll').then(fast)
        await vi.advanceTimersByTimeAsync(100)
        await fastCall
        expect(fast).toHaveBeenCalled()
    })
})
