import {Link} from 'react-router'
import './Button.css'

export default function ButtonLink({to, variant = 'primary', children}) {
    return (
        <Link to={to} className={`app-button app-button-${variant}`}>
            {children}
        </Link>
    )
}
