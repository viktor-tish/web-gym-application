import {useNavigate} from 'react-router'
import useAuth from '../../hooks/useAuth.js'
import {dataSource} from '../../config.js'

export default function UserStatus() {
    const {session, logout} = useAuth()
    const navigate = useNavigate()

    async function handleLogout() {
        await logout()
        navigate('/login')
    }

    return (
        <p className="user-status">
            Signed in as @{session.username} ({session.role.toLowerCase()}) · data: {dataSource} ·{' '}
            <button type="button" className="link-button" onClick={handleLogout}>Sign out</button>
        </p>
    )
}
