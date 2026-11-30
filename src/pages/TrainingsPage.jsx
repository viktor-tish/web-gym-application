import Section from '../components/ui/Section.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import TrainingList from '../components/trainings/TrainingList.jsx'
import TrainingFilters from '../components/trainings/TrainingFilters.jsx'
import useTrainingFilters from '../hooks/useTrainingFilters.js'
import useTrainings from '../hooks/useTrainings.js'
import {confirmDeleteTraining} from '../domain/trainingRules.js'

export default function TrainingsPage() {
    const {items, remove} = useTrainings()
    const filters = useTrainingFilters(items)

    function handleDelete(training) {
        if (confirmDeleteTraining(training)) {
            remove(training.id)
        }
    }

    if (items.length === 0) {
        return (
            <Section id="trainings" title="My Trainings">
                <p className="empty-message">You have no trainings yet. Choose a trainer to plan the first one.</p>
                <ButtonLink to="/trainers">Choose a trainer</ButtonLink>
            </Section>
        )
    }

    return (
        <Section id="trainings" title="My Trainings">
            <p>
                Trainings: {items.length} · shown: {filters.visible.length}.
                Changes are kept until the page is reloaded.
            </p>
            <TrainingFilters filters={filters}/>
            {filters.visible.length === 0
                ? <p className="empty-message">No trainings match the filters.</p>
                : <TrainingList items={filters.visible} onDelete={handleDelete}/>}
        </Section>
    )
}
