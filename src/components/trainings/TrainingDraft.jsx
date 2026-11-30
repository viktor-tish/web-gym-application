import {useState} from 'react'
import TrainingForm from './TrainingForm.jsx'
import TrainingDraftSummary from './TrainingDraftSummary.jsx'
import {validateTraining} from '../../domain/trainingRules.js'
import './TrainingDraft.css'

export default function TrainingDraft({mode, initialValues, trainers, onSubmit, onCancel}) {
    const [draft, setDraft] = useState(initialValues)
    const [submitted, setSubmitted] = useState(false)

    const errors = submitted ? validateTraining(draft, {trainers, mode}) : {}
    const dirty = Object.keys(initialValues).some((field) => draft[field] !== initialValues[field])
    const trainer = trainers.find((item) => item.username === draft.trainerUsername)

    function handleChange(field, value) {
        setDraft((previous) => ({...previous, [field]: value}))
    }

    function handleSubmit() {
        setSubmitted(true)
        onSubmit(draft)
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
                trainer={trainer}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onClear={() => setDraft({...initialValues, name: '', date: '', duration: ''})}
                onCancel={handleCancel}
            />
            <TrainingDraftSummary trainer={trainer} draft={draft}/>
        </div>
    )
}
