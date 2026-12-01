import ServiceError from '../ServiceError.js'
import {mockDelay} from '../../config.js'

const CONTROL_KEY = 'gymapp.mock.control'

function readControl() {
    try {
        return {delay: mockDelay, nextDelay: null, failures: [], ...JSON.parse(sessionStorage.getItem(CONTROL_KEY))}
    } catch {
        return {delay: mockDelay, nextDelay: null, failures: []}
    }
}

function writeControl(control) {
    try {
        sessionStorage.setItem(CONTROL_KEY, JSON.stringify(control))
    } catch {
        return
    }
}

function wait(ms, signal) {
    return new Promise((resolve, reject) => {
        const abort = () => {
            clearTimeout(timer)
            reject(new DOMException('The request was aborted.', 'AbortError'))
        }
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', abort)
            resolve()
        }, ms)
        if (signal?.aborted) {
            abort()
        }
        signal?.addEventListener('abort', abort, {once: true})
    })
}

export async function simulate(operation, signal) {
    const control = readControl()
    await wait(control.nextDelay ?? control.delay, signal)

    const current = readControl()
    const fails = current.failures.includes(operation)
    writeControl({...current, nextDelay: null, failures: current.failures.filter((item) => item !== operation)})

    if (fails) {
        throw new ServiceError('SERVER', `The mock service failed to complete «${operation}». Try again.`)
    }
}

export const mockControls = {
    failNext(operation) {
        const control = readControl()
        writeControl({...control, failures: [...new Set([...control.failures, operation])]})
    },
    slowNext(ms) {
        writeControl({...readControl(), nextDelay: ms})
    },
    setDelay(ms) {
        writeControl({...readControl(), delay: ms})
    },
}
