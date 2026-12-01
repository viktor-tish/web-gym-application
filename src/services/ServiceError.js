export default class ServiceError extends Error {
    constructor(code, message, fieldErrors = {}) {
        super(message)
        this.name = 'ServiceError'
        this.code = code
        this.fieldErrors = fieldErrors
    }
}

export function isAbort(error) {
    return error?.name === 'AbortError'
}

export function toFailure(error) {
    return {ok: false, message: error.message, errors: error.fieldErrors ?? {}}
}
