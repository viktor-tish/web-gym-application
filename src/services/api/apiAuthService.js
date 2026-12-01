import {request} from './http.js'

export const apiAuthService = {
    async login({username, password}) {
        return request('/auth/login', {method: 'POST', body: {username, password}, auth: false})
    },

    async register(input) {
        return request('/trainees', {method: 'POST', body: input, auth: false})
    },

    async logout() {
        return request('/auth/logout', {method: 'POST'})
    },
}
