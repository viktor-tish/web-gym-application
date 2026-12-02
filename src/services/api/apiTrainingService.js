import {request} from './http.js'
import {requireSession, requireUsername} from '../session.js'

function user() {
    return encodeURIComponent(requireUsername())
}

export const apiTrainingService = {
    async getAll({signal} = {}) {
        const {role, username} = requireSession()
        const group = role === 'TRAINER' ? 'trainers' : 'trainees'
        return request(`/${group}/${encodeURIComponent(username)}/trainings`, {signal})
    },

    async getById(id, {signal} = {}) {
        return request(`/trainings/${encodeURIComponent(id)}`, {signal})
    },

    async create(input) {
        return request('/trainings', {method: 'POST', body: {...input, traineeUsername: requireUsername()}})
    },

    async update(id, input) {
        return request(`/trainings/${encodeURIComponent(id)}`, {method: 'PATCH', body: {name: input.name}})
    },

    async delete(id) {
        return request(`/trainers/${user()}/trainings/${encodeURIComponent(id)}`, {method: 'DELETE'})
    },

    canDelete(session) {
        return session?.role === 'TRAINER'
    },
}
