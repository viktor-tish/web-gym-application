import TrainingForm from '../components/trainings/TrainingForm.jsx'
import TrainerList from "../components/trainers/TrainerList.jsx";
import Section from "../components/ui/Section.jsx";
import {trainers} from "../data/trainers.js";

export default function NewTrainingPage() {
    return (
        <Section id="new-training" title="New Training">
            {trainers.length === 0 ?
                <p className="empty-message">Choose a trainer first to plan a training.</p>
                : (
                    <>
                        <h3>Your trainers</h3>
                        <TrainerList items={trainers}/>

                        <h3>Training details</h3>
                        <TrainingForm trainers={trainers}/>
                    </>
                )
            }
        </Section>
    )
}
