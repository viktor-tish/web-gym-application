import {request} from './http.js'
import {requireSession, requireUsername} from '../session.js'

function user() {
    return encodeURIComponent(requireUsername())
}

export const apiProfileService = {
    async get({signal} = {}) {
        const {role, username} = requireSession()
        const group = role === 'TRAINER' ? 'trainers' : 'trainees'
        return request(`/${group}/${encodeURIComponent(username)}`, {signal})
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
