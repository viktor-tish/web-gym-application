import Section from '../components/ui/Section.jsx'
import TrainingList from '../components/trainings/TrainingList.jsx'
import {trainings} from "../data/trainings.js";

export default function HomePage() {
    return (
        <>
            <Section id="about" title="About GymApp">
                <p>
                    GymApp helps trainees and trainers plan trainings, follow the schedule
                    and keep their profiles up to date.
                </p>
            </Section>

            <Section id="trainings" title="My Trainings">
                <p>Sessions in registry: {trainings.length}</p>
                <TrainingList items={trainings}/>
            </Section>
        </>
    )
}
