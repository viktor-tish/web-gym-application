import {useEffect, useState} from 'react'
import {TrainingsContext} from './TrainingsContext.js'
import {trainingService} from '../services/index.js'
import {isAbort, toFailure} from '../services/ServiceError.js'
import {hasErrors, toTrainingInput, toTrainingItem, validateTraining} from '../domain/trainingRules.js'
import useProfile from '../hooks/useProfile.js'
import useAuth from '../hooks/useAuth.js'

export default function TrainingsProvider({children}) {
    const {session} = useAuth()
    const {profile} = useProfile()
    const trainers = profile?.trainers ?? []
    const [attempt, setAttempt] = useState(0)
    const [state, setState] = useState({status: 'loading', items: [], error: null})
    const [notice, setNotice] = useState('')

    useEffect(() => {
        const controller = new AbortController()

        trainingService.getAll({signal: controller.signal})
            .then((items) => setState({status: 'success', items, error: null}))
            .catch((error) => {
                if (!isAbort(error)) {
                    setState({status: 'error', items: [], error})
                }
            })

        return () => controller.abort()
    }, [attempt])

    function retry() {
        setState((previous) => ({...previous, status: 'loading'}))
        setAttempt((value) => value + 1)
    }

    function setItems(change) {
        setState((previous) => ({...previous, items: change(previous.items)}))
    }

    async function create(values) {
        const errors = validateTraining(values, {trainers, mode: 'create'})
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }

        try {
            const training = await trainingService.create(toTrainingInput(values))
            setItems((items) => [...items, toTrainingItem(training)])
            setNotice(`Training «${training.name}» was created.`)
            return {ok: true, training}
        } catch (error) {
            return toFailure(error)
        }
    }

    async function update(id, values) {
        const errors = validateTraining(values, {trainers, mode: 'edit'})
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }

        try {
            const training = await trainingService.update(id, toTrainingInput(values))
            setItems((items) => items.map((item) => item.id === id ? toTrainingItem(training) : item))
            setNotice(`Training «${training.name}» was updated.`)
            return {ok: true, training}
        } catch (error) {
            return toFailure(error)
        }
    }

    async function remove(training) {
        try {
            await trainingService.delete(training.id)
            setItems((items) => items.filter((item) => item.id !== training.id))
            setNotice(`Training «${training.name}» was deleted.`)
            return {ok: true}
        } catch (error) {
            return toFailure(error)
        }
    }

    const value = {
        ...state,
        retry,
        fetchById: (id, options) => trainingService.getById(id, options),
        create,
        canDelete: trainingService.canDelete(session),
        update,
        remove,
        notice,
        clearNotice: () => setNotice(''),
    }

    return (
        <TrainingsContext.Provider value={value}>
            {children}
        </TrainingsContext.Provider>
    )
}
