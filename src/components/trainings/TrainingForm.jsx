import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'
import describedBy from '../ui/describedBy.js'
import {DURATION_MAX, DURATION_MIN, NAME_MAX, NAME_MIN, SHORT_TYPE_MAX, SHORT_TYPES} from '../../domain/trainingRules.js'
import './TrainingForm.css'

export default function TrainingForm({mode, values, errors, submitting, submitError, onChange, onSubmit, onClear, onCancel}) {
    const editing = mode === 'edit'

    function handleSubmit(event) {
        event.preventDefault()
        onSubmit()
    }

    return (
        <form className="training-form" noValidate onSubmit={handleSubmit}>
            {submitError && <p className="form-error" role="alert">{submitError}</p>}
            {editing && (
                <p className="form-note">
                    Only the name can be changed: trainer, date and duration are synchronized with reports.
                </p>
            )}

            <FormField
                id="training-name"
                label="Name"
                hint={`From ${NAME_MIN} to ${NAME_MAX} characters`}
                error={errors.name}
            >
                <input
                    id="training-name"
                    type="text"
                    value={values.name}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={describedBy('training-name', true, errors.name)}
                    onChange={(event) => onChange('name', event.target.value)}
                />
            </FormField>

            <FormField id="training-date" label="Date" error={errors.date}>
                <input
                    id="training-date"
                    type="date"
                    value={values.date}
                    disabled={editing}
                    aria-invalid={Boolean(errors.date)}
                    aria-describedby={describedBy('training-date', false, errors.date)}
                    onChange={(event) => onChange('date', event.target.value)}
                />
            </FormField>

            <FormField
                id="training-duration"
                label="Duration"
                hint={`${DURATION_MIN}–${DURATION_MAX} minutes; ${SHORT_TYPES.join(' and ')} up to ${SHORT_TYPE_MAX}`}
                error={errors.duration}
            >
                <input
                    id="training-duration"
                    type="number"
                    value={values.duration}
                    disabled={editing}
                    aria-invalid={Boolean(errors.duration)}
                    aria-describedby={describedBy('training-duration', true, errors.duration)}
                    onChange={(event) => onChange('duration', event.target.value)}
                />
            </FormField>

            <div className="form-actions">
                {!editing && <Button variant="secondary" disabled={submitting} onClick={onClear}>Clear fields</Button>}
                <Button variant="secondary" disabled={submitting} onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={submitting}>
                    {submitting ? 'Saving…' : editing ? 'Save name' : 'Create training'}
                </Button>
            </div>
        </form>
    )
}
