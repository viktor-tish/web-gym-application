import Section from '../components/ui/Section.jsx'
import TrainingList from '../components/trainings/TrainingList.jsx'
import TrainingFilters from '../components/trainings/TrainingFilters.jsx'
import useTrainingFilters from '../hooks/useTrainingFilters.js'
import {trainings} from '../data/trainings.js'

export default function TrainingsPage() {
    const filters = useTrainingFilters(trainings)
    const noMatches = trainings.length > 0 && filters.visible.length === 0

    return (
        <Section id="trainings" title="My Trainings">
            <p>Sessions in registry: {trainings.length} · shown: {filters.visible.length}</p>
            <TrainingFilters
                query={filters.query}
                onQueryChange={filters.setQuery}
                onlyUpcoming={filters.onlyUpcoming}
                onOnlyUpcomingChange={filters.setOnlyUpcoming}
                onReset={filters.reset}
            />
            {noMatches
                ? <p className="empty-message">No trainings match the filters.</p>
                : <TrainingList items={filters.visible}/>}
        </Section>
    )
}
