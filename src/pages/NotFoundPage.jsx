import {Link} from 'react-router'
import Section from '../components/ui/Section.jsx'

export default function NotFoundPage() {
    return (
        <Section id="not-found" title="Page not found">
            <p className="empty-message">This address does not match any page of GymApp.</p>
            <Link to="/">Go to the home page</Link>
        </Section>
    )
}
