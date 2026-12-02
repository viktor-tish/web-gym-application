import {useState} from 'react'
import Section from '../components/ui/Section.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import Notice from '../components/ui/Notice.jsx'
import LoadState from '../components/ui/LoadState.jsx'
import TrainingList from '../components/trainings/TrainingList.jsx'
import TrainingFilters from '../components/trainings/TrainingFilters.jsx'
import useTrainingFilters from '../hooks/useTrainingFilters.js'
import useTrainings from '../hooks/useTrainings.js'
import useAuth from '../hooks/useAuth.js'
import {confirmDeleteTraining} from '../domain/trainingRules.js'

export default function TrainingsPage() {
    const {status, error, items, retry, remove, canDelete} = useTrainings()
    const {session} = useAuth()
    const filters = useTrainingFilters(items)
    const [deletingId, setDeletingId] = useState(null)
    const [deleteError, setDeleteError] = useState('')

    async function handleDelete(training) {
        if (!confirmDeleteTraining(training)) {
            return
        }

        setDeletingId(training.id)
        setDeleteError('')
        const result = await remove(training)
        setDeletingId(null)
        if (!result.ok) {
            setDeleteError(`Training «${training.name}» was not deleted. ${result.message}`)
        }
    }

    if (status !== 'success') {
        return (
            <Section id="trainings" title="My Trainings">
                <LoadState status={status} error={error} label="trainings" onRetry={retry}/>
            </Section>
        )
    }

    if (items.length === 0) {
        return (
            <Section id="trainings" title="My Trainings">
                {session.role === 'TRAINER'
                    ? <p className="empty-message">You have no trainings yet.</p>
                    : (
                        <>
                            <p className="empty-message">You have no trainings yet. Choose a trainer to plan the first one.</p>
                            <ButtonLink to="/trainers">Choose a trainer</ButtonLink>
                        </>
                    )}
            </Section>
        )
    }

    return (
        <Section id="trainings" title="My Trainings">
            <p>Trainings: {items.length} · shown: {filters.visible.length}.</p>
            <Notice message={deleteError} variant="error" onClose={() => setDeleteError('')}/>
            <TrainingFilters filters={filters}/>
            {filters.visible.length === 0
                ? <p className="empty-message">No trainings match the filters.</p>
                : (
                    <TrainingList
                        items={filters.visible}
                        deletingId={deletingId}
                        onDelete={canDelete ? handleDelete : undefined}
                    />
                )}
        </Section>
    )
}
