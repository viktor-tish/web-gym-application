import {request} from './http.js'
import {requireUsername} from '../session.js'

export const apiAuthService = {
    async login({username, password}) {
        return request('/auth/login', {method: 'POST', body: {username, password}, auth: false})
    },

    async register(input) {
        return request('/trainees', {method: 'POST', body: input, auth: false})
    },

    async changePassword({oldPassword, newPassword}) {
        const username = requireUsername()
        return request('/auth/change-password', {
            method: 'POST',
            body: {username, oldPassword, newPassword},
            keepSession: true,
        })
    },

    async logout() {
        return request('/auth/logout', {method: 'POST'})
    },
}
