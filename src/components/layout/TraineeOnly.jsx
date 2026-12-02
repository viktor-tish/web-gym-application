import {Navigate, Outlet} from 'react-router'
import useAuth from '../../hooks/useAuth.js'

export default function TraineeOnly() {
    const {session} = useAuth()

    return session.role === 'TRAINEE' ? <Outlet/> : <Navigate to="/" replace/>
}
