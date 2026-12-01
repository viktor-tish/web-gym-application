import {useState} from 'react'
import TrainingForm from './TrainingForm.jsx'
import TrainingDraftSummary from './TrainingDraftSummary.jsx'
import {hasErrors, validateTraining} from '../../domain/trainingRules.js'
import './TrainingDraft.css'

export default function TrainingDraft({mode, initialValues, trainers, onSubmit, onCancel}) {
    const [draft, setDraft] = useState(initialValues)
    const [submitted, setSubmitted] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState('')
    const [serverErrors, setServerErrors] = useState({})

    const errors = submitted ? {...serverErrors, ...validateTraining(draft, {trainers, mode})} : {}
    const dirty = Object.keys(initialValues).some((field) => draft[field] !== initialValues[field])
    const trainer = trainers.find((item) => item.username === draft.trainerUsername)

    function handleChange(field, value) {
        setDraft((previous) => ({...previous, [field]: value}))
        setServerErrors({})
    }

    async function handleSubmit() {
        setSubmitted(true)
        if (hasErrors(validateTraining(draft, {trainers, mode}))) {
            return
        }

        setSubmitting(true)
        setSubmitError('')
        const result = await onSubmit(draft)
        if (!result.ok) {
            setSubmitting(false)
            setSubmitError(result.message ?? '')
            setServerErrors(result.errors ?? {})
        }
    }

    function handleCancel() {
        if (!dirty || window.confirm('Discard unsaved changes?')) {
            onCancel()
        }
    }

    return (
        <div className="training-draft">
            <TrainingForm
                mode={mode}
                values={draft}
                errors={errors}
                submitting={submitting}
                submitError={submitError}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onClear={() => setDraft({...initialValues, name: '', date: '', duration: ''})}
                onCancel={handleCancel}
            />
            <TrainingDraftSummary trainer={trainer} draft={draft}/>
        </div>
    )
}
