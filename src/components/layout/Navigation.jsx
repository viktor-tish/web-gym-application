import {NavLink} from 'react-router'

export default function Navigation({links}) {
    return (
        <nav aria-label="Main navigation">
            <ul className="nav-list">
                {links.map((link) => (
                    <li key={link.to}>
                        <NavLink to={link.to} end={link.to === '/'}>{link.label}</NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
