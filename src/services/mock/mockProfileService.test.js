import {beforeEach, describe, expect, test} from 'vitest'
import {mockProfileService} from './mockProfileService.js'
import {mockControls} from './mockControl.js'
import {resetDb} from './mockDb.js'
import {makeToken} from '../../test/fixtures.js'
import {saveToken} from '../session.js'

beforeEach(() => {
    mockControls.setDelay(0)
    resetDb()
    saveToken(makeToken())
})

describe('setTrainers', () => {
    test('saves the list and returns the trainers', async () => {
        const all = [...(await mockProfileService.get()).trainers.map((trainer) => trainer.username)]
        const [available] = await mockProfileService.getNotAssignedTrainers()

        const saved = await mockProfileService.setTrainers([...all, available.username])

        expect(saved.map((trainer) => trainer.username)).toEqual([...all, available.username])
        expect((await mockProfileService.get()).trainers).toHaveLength(all.length + 1)
        expect((await mockProfileService.getNotAssignedTrainers()).map((trainer) => trainer.username)).not.toContain(available.username)
    })

    test('rejects an empty list', async () => {
        await expect(mockProfileService.setTrainers([])).rejects.toMatchObject({code: 'VALIDATION'})
    })

    test('rejects an unknown trainer and keeps the saved list', async () => {
        const before = (await mockProfileService.get()).trainers
        await expect(mockProfileService.setTrainers(['nobody'])).rejects.toMatchObject({code: 'NOT_FOUND'})
        expect((await mockProfileService.get()).trainers).toEqual(before)
    })
})
