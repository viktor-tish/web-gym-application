import Section from '../components/ui/Section.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import useAuth from '../hooks/useAuth.js'

export default function HomePage() {
    const {session} = useAuth()

    return (
        <>
            <Section id="about" title="About GymApp">
                <p>
                    GymApp helps trainees and trainers plan trainings, follow the schedule
                    and keep their profiles up to date.
                </p>
            </Section>

            <Section id="start" title="Get started">
                <div className="page-links">
                    <ButtonLink to="/trainings">View my trainings</ButtonLink>
                    {session.role === 'TRAINEE' && <ButtonLink to="/trainers" variant="secondary">Choose a trainer</ButtonLink>}
                    <ButtonLink to="/profile" variant="secondary">Open my profile</ButtonLink>
                </div>
            </Section>
        </>
    )
}
