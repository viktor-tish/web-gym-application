import {useState} from 'react'
import {useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import Notice from '../components/ui/Notice.jsx'
import LoadState from '../components/ui/LoadState.jsx'
import TrainerList from '../components/trainers/TrainerList.jsx'
import useSelectedTrainer from '../hooks/useSelectedTrainer.js'
import useProfile from '../hooks/useProfile.js'
import useQuery from '../hooks/useQuery.js'

export default function TrainersPage() {
    const {selectedUsername, selectTrainer, clearSelection} = useSelectedTrainer()
    const {status, error, profile, retry, fetchNotAssignedTrainers, setTrainers} = useProfile()
    const available = useQuery('not-assigned', fetchNotAssignedTrainers)
    const navigate = useNavigate()
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState({text: '', variant: 'success'})

    function handleSelect(username) {
        selectTrainer(username)
        navigate(`/trainings/new?trainer=${username}`)
    }

    async function applyChange(usernames, successText) {
        setSaving(true)
        setMessage({text: '', variant: 'success'})
        const result = await setTrainers(usernames)
        setSaving(false)
        if (result.ok) {
            setMessage({text: successText, variant: 'success'})
            available.retry()
        } else {
            setMessage({text: result.message, variant: 'error'})
        }
        return result
    }

    function handleAdd(trainer) {
        const usernames = [...profile.trainers.map((item) => item.username), trainer.username]
        return applyChange(usernames, `@${trainer.username} was added to your trainers.`)
    }

    async function handleRemove(trainer) {
        if (!window.confirm(`Remove @${trainer.username} from your trainers?`)) {
            return
        }
        const usernames = profile.trainers.map((item) => item.username).filter((item) => item !== trainer.username)
        const result = await applyChange(usernames, `@${trainer.username} was removed from your trainers.`)
        if (result.ok && selectedUsername === trainer.username) {
            clearSelection()
        }
    }

    const canRemove = status === 'success' && profile.trainers.length > 1

    return (
        <>
            <Section id="trainers" title="Your Trainers">
                <p>Choose a trainer to plan a new training.</p>
                <Notice message={message.text} variant={message.variant} onClose={() => setMessage({text: '', variant: 'success'})}/>
                {status === 'success'
                    ? (
                        <>
                            <TrainerList
                                items={profile.trainers}
                                selectedUsername={selectedUsername}
                                onSelect={handleSelect}
                                onRemove={canRemove ? handleRemove : undefined}
                                busy={saving}
                                emptyMessage="No trainers assigned yet. Add one below."
                            />
                            {!canRemove && profile.trainers.length === 1 && (
                                <p>At least one trainer must stay assigned, so the last one cannot be removed.</p>
                            )}
                        </>
                    )
                    : <LoadState status={status} error={error} label="your trainers" onRetry={retry}/>}
            </Section>

            <Section id="available-trainers" title="Available Trainers">
                <p>Active trainers not assigned to you.</p>
                {available.status === 'success'
                    ? (
                        <TrainerList
                            items={available.data}
                            onAdd={status === 'success' ? handleAdd : undefined}
                            busy={saving}
                            emptyMessage="No other trainers are available."
                        />
                    )
                    : <LoadState status={available.status} error={available.error} label="available trainers" onRetry={available.retry}/>}
            </Section>
        </>
    )
}
