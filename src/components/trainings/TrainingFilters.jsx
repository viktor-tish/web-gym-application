import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'
import './TrainingFilters.css'

export default function TrainingFilters({query, onQueryChange, onlyUpcoming, onOnlyUpcomingChange, onReset}) {
    return (
        <div className="training-filters">
            <FormField id="training-search" label="Search by name">
                <input
                    id="training-search"
                    type="search"
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                />
            </FormField>

            <label className="checkbox-field">
                <input
                    type="checkbox"
                    checked={onlyUpcoming}
                    onChange={(event) => onOnlyUpcomingChange(event.target.checked)}
                />
                Only upcoming
            </label>

            <Button variant="secondary" onClick={onReset}>Reset filters</Button>
        </div>
    )
}
