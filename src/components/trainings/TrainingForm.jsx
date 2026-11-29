import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'

export default function TrainingForm({trainers}) {
    return (
        <div>
            <form
                className="training-form"
                onSubmit={event => event.preventDefault()}
            >
                <FormField id="training-trainer" label="Trainer">
                    <select id="training-trainer" defaultValue="">
                        <option value="" disabled>Select a trainer</option>
                        {trainers.map((trainer) => (
                            <option key={trainer.username} value={trainer.username}>
                                {trainer.firstName} {trainer.lastName}
                            </option>
                        ))}
                    </select>
                </FormField>

                <FormField id="training-name" label="Name">
                    <input id="training-name" type="text"/>
                </FormField>

                <FormField id="training-date" label="Date">
                    <input id="training-date" type="date"/>
                </FormField>

                <FormField id="training-duration" label="Duration" hint="In minutes, greater than 0">
                    <input
                        id="training-duration"
                        type="number"
                        min="1"
                        aria-describedby="training-duration-hint"
                    />
                </FormField>

                <div className="form-actions">
                    <Button type="reset" variant="secondary">Clear fields</Button>
                    <Button disabled>Submit will be available later</Button>
                </div>
            </form>
        </div>
    )
}