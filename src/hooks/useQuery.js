import {useEffect, useRef, useState} from 'react'
import {isAbort} from '../services/ServiceError.js'

export default function useQuery(key, queryFn) {
    const queryRef = useRef(queryFn)
    const [attempt, setAttempt] = useState(0)
    const [result, setResult] = useState({key: null, attempt: -1, status: 'loading'})

    useEffect(() => {
        queryRef.current = queryFn
    })

    useEffect(() => {
        const controller = new AbortController()

        queryRef.current({signal: controller.signal})
            .then((data) => setResult({key, attempt, status: 'success', data}))
            .catch((error) => {
                if (!isAbort(error)) {
                    setResult({key, attempt, status: 'error', error})
                }
            })

        return () => controller.abort()
    }, [key, attempt])

    const current = result.key === key && result.attempt === attempt ? result : {status: 'loading'}

    return {...current, retry: () => setAttempt((value) => value + 1)}
}
