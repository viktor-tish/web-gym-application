import Navigation from './Navigation.jsx'
import './AppLayout.css'

export default function AppLayout({title, subtitle, links, status, children}) {
    return (
        <>
            <header className="app-header">
                <h1>{title}</h1>
                <p>{subtitle}</p>
                <Navigation links={links}/>
                {status}
            </header>
            <main className="app-main">{children}</main>
            <footer className="app-footer">© 2026 {title}</footer>
        </>
    )
}
