import {useEffect, useState} from 'react'
import {ProfileContext} from './ProfileContext.js'
import {profileService} from '../services/index.js'
import {isAbort, toFailure} from '../services/ServiceError.js'
import {hasErrors} from '../domain/trainingRules.js'
import {toProfileInput, validateProfile} from '../domain/profileRules.js'

export default function ProfileProvider({children}) {
    const [attempt, setAttempt] = useState(0)
    const [state, setState] = useState({status: 'loading', profile: null, error: null})
    const [notice, setNotice] = useState('')

    useEffect(() => {
        const controller = new AbortController()

        profileService.get({signal: controller.signal})
            .then((profile) => setState({status: 'success', profile, error: null}))
            .catch((error) => {
                if (!isAbort(error)) {
                    setState({status: 'error', profile: null, error})
                }
            })

        return () => controller.abort()
    }, [attempt])

    function retry() {
        setState((previous) => ({...previous, status: 'loading'}))
        setAttempt((value) => value + 1)
    }

    async function update(values) {
        const errors = validateProfile(values)
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }

        try {
            const profile = await profileService.update(toProfileInput(values))
            setState({status: 'success', profile, error: null})
            setNotice('Profile was updated.')
            return {ok: true, profile}
        } catch (error) {
            return toFailure(error)
        }
    }

    async function setTrainers(usernames) {
        if (usernames.length === 0) {
            return {ok: false, message: 'You need at least one trainer.'}
        }

        try {
            const trainers = await profileService.setTrainers(usernames)
            setState((previous) => ({...previous, profile: {...previous.profile, trainers}}))
            return {ok: true, trainers}
        } catch (error) {
            return toFailure(error)
        }
    }

    const value = {
        ...state,
        setTrainers,
        retry,
        update,
        fetchNotAssignedTrainers: (options) => profileService.getNotAssignedTrainers(options),
        notice,
        clearNotice: () => setNotice(''),
    }

    return (
        <ProfileContext.Provider value={value}>
            {children}
        </ProfileContext.Provider>
    )
}
