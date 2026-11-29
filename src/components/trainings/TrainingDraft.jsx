import {useState} from 'react'
import TrainingForm from './TrainingForm.jsx'
import TrainingDraftSummary from './TrainingDraftSummary.jsx'
import './TrainingDraft.css'

const emptyDraft = {trainingName: '', trainingDate: '', trainingDuration: ''}

export default function TrainingDraft({trainer, onCancel}) {
    const [draft, setDraft] = useState(emptyDraft)

    function handleChange(field, value) {
        setDraft((previous) => ({...previous, [field]: value}))
    }

    return (
        <div className="training-draft">
            <TrainingForm
                trainer={trainer}
                draft={draft}
                onChange={handleChange}
                onClear={() => setDraft(emptyDraft)}
                onCancel={onCancel}
            />
            <TrainingDraftSummary trainer={trainer} draft={draft}/>
        </div>
    )
}
