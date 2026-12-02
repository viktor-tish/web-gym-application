import {request} from './http.js'
import {requireUsername} from '../session.js'

function user() {
    return encodeURIComponent(requireUsername())
}

export const apiProfileService = {
    async get({signal} = {}) {
        return request(`/trainees/${user()}`, {signal})
    },

    async update(input) {
        return request(`/trainees/${user()}`, {method: 'PUT', body: input})
    },

    async setTrainers(usernames) {
        return request(`/trainees/${user()}/trainers`, {method: 'PUT', body: {trainers: usernames}})
    },

    async getNotAssignedTrainers({signal} = {}) {
        return request(`/trainees/${user()}/trainers/not-assigned`, {signal})
    },
}
