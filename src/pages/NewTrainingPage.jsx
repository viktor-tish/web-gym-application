import {useEffect} from 'react'
import TrainingDraft from '../components/trainings/TrainingDraft.jsx'
import TrainerList from '../components/trainers/TrainerList.jsx'
import Section from '../components/ui/Section.jsx'
import useSelectedTrainer from '../hooks/useSelectedTrainer.js'
import {trainers} from '../data/trainers.js'

export default function NewTrainingPage() {
    const {selectedUsername, selectTrainer, clearSelection} = useSelectedTrainer()
    const selectedTrainer = trainers.find((trainer) => trainer.username === selectedUsername)

    useEffect(() => {
        if (!selectedUsername) {
            return
        }

        const previousTitle = document.title
        document.title = `New training with @${selectedUsername} · GymApp`

        return () => {
            document.title = previousTitle
        }
    }, [selectedUsername])

    return (
        <Section id="new-training" title="New Training">
            {trainers.length === 0 ?
                <p className="empty-message">No trainers available to plan a training.</p>
                : (<>
                    <h3>Your trainers</h3>
                    <TrainerList
                        items={trainers}
                        selectedUsername={selectedUsername}
                        onSelect={selectTrainer}
                    />
                    <h3>Training details</h3>
                    {selectedTrainer
                        ? <TrainingDraft
                            key={selectedTrainer.username}
                            trainer={selectedTrainer}
                            onCancel={clearSelection}
                        />
                        : <p className="empty-message">Choose a trainer first to plan a training.</p>}
                </>)}
        </Section>
    )
}
