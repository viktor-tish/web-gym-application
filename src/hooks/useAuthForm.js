import {useState} from 'react'
import {hasErrors} from '../domain/trainingRules.js'

export default function useAuthForm(initialValues, validate, submit) {
    const [values, setValues] = useState(initialValues)
    const [submitted, setSubmitted] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState('')
    const [serverErrors, setServerErrors] = useState({})

    const errors = submitted ? {...serverErrors, ...validate(values)} : {}

    function handleChange(field, value) {
        setValues((previous) => ({...previous, [field]: value}))
        setServerErrors({})
    }

    async function handleSubmit() {
        setSubmitted(true)
        if (hasErrors(validate(values))) {
            return
        }

        setSubmitting(true)
        setSubmitError('')
        const result = await submit(values)
        if (!result.ok) {
            setSubmitting(false)
            setSubmitError(result.message ?? '')
            setServerErrors(result.errors ?? {})
        }
    }

    return {values, errors, submitting, submitError, onChange: handleChange, onSubmit: handleSubmit}
}
