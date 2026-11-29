import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'
import './TrainingForm.css'

export default function TrainingForm({trainer, draft, onChange, onClear, onCancel}) {
    return (
        <form
            className="training-form"
            onSubmit={(event) => event.preventDefault()}
        >
            <p className="form-note">
                Trainer: {trainer.firstName} {trainer.lastName} (@{trainer.username}).
                Choosing another trainer starts a new empty draft.
            </p>

            <FormField id="training-name" label="Name">
                <input
                    id="training-name"
                    type="text"
                    value={draft.trainingName}
                    onChange={(event) => onChange('trainingName', event.target.value)}
                />
            </FormField>

            <FormField id="training-date" label="Date">
                <input
                    id="training-date"
                    type="date"
                    value={draft.trainingDate}
                    onChange={(event) => onChange('trainingDate', event.target.value)}
                />
            </FormField>

            <FormField id="training-duration" label="Duration" hint="In minutes, greater than 0">
                <input
                    id="training-duration"
                    type="number"
                    min="1"
                    aria-describedby="training-duration-hint"
                    value={draft.trainingDuration}
                    onChange={(event) => onChange('trainingDuration', event.target.value)}
                />
            </FormField>

            <div className="form-actions">
                <Button variant="secondary" onClick={onClear}>Clear fields</Button>
                <Button variant="secondary" onClick={onCancel}>Cancel selection</Button>
                <Button type="submit" disabled>Submit will be available later</Button>
            </div>
        </form>
    )
}
