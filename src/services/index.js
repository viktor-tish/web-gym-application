import {dataSource} from '../config.js'
import {mockAuthService} from './mock/mockAuthService.js'
import {mockTrainingService} from './mock/mockTrainingService.js'
import {mockProfileService} from './mock/mockProfileService.js'
import {mockControls} from './mock/mockControl.js'
import {resetDb} from './mock/mockDb.js'
import {apiAuthService} from './api/apiAuthService.js'
import {apiTrainingService} from './api/apiTrainingService.js'
import {apiProfileService} from './api/apiProfileService.js'

const implementations = {
    mock: {authService: mockAuthService, trainingService: mockTrainingService, profileService: mockProfileService},
    api: {authService: apiAuthService, trainingService: apiTrainingService, profileService: apiProfileService},
}

export const {authService, trainingService, profileService} = implementations[dataSource]

if (dataSource === 'mock') {
    window.gymMock = {...mockControls, reset: resetDb}
}
