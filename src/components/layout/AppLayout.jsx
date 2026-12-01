import {Outlet} from 'react-router'
import Navigation from './Navigation.jsx'
import './AppLayout.css'

export default function AppLayout({
    title = 'GymApp',
    subtitle = 'Track your trainings, stay on top of your goals.',
    links,
    status,
    children,
}) {
    return (
        <>
            <header className="app-header">
                <h1>{title}</h1>
                <p>{subtitle}</p>
                <Navigation links={links}/>
                {status}
            </header>
            <main className="app-main">
                {children ?? <Outlet/>}
            </main>
            <footer className="app-footer">© 2026 {title}</footer>
        </>
    )
}
