export default function Navigation({links}) {
    return (
        <nav aria-label="Main navigation">
            <ul className="nav-list">
                {links.map((link) => (
                    <li key={link.href}>
                        <a href={link.href}>{link.label}</a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
