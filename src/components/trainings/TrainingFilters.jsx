import FormField from '../ui/FormField.jsx'
import Button from '../ui/Button.jsx'
import {trainingTypes} from '../../data/trainingTypes.js'
import {SORT_OPTIONS} from '../../hooks/useTrainingFilters.js'
import './TrainingFilters.css'

export default function TrainingFilters({filters}) {
    return (
        <div className="training-filters">
            <FormField id="training-search" label="Search by name">
                <input
                    id="training-search"
                    type="search"
                    value={filters.query}
                    onChange={(event) => filters.setQuery(event.target.value)}
                />
            </FormField>

            <FormField id="training-type" label="Type">
                <select
                    id="training-type"
                    value={filters.typeId}
                    onChange={(event) => filters.setTypeId(event.target.value)}
                >
                    <option value="">All types</option>
                    {trainingTypes.map((type) => (
                        <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                </select>
            </FormField>

            <FormField id="training-sort" label="Sort">
                <select
                    id="training-sort"
                    value={filters.sort}
                    onChange={(event) => filters.setSort(event.target.value)}
                >
                    {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
            </FormField>

            <label className="checkbox-field">
                <input
                    type="checkbox"
                    checked={filters.onlyUpcoming}
                    onChange={(event) => filters.setOnlyUpcoming(event.target.checked)}
                />
                Only upcoming
            </label>

            <Button variant="secondary" onClick={filters.reset}>Reset filters</Button>
        </div>
    )
}
