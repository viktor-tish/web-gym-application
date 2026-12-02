import {NavLink, Outlet} from 'react-router'
import Notice from '../ui/Notice.jsx'
import useTrainings from '../../hooks/useTrainings.js'
import useAuth from '../../hooks/useAuth.js'
import './TrainingsLayout.css'

export default function TrainingsLayout() {
    const {notice, clearNotice} = useTrainings()
    const {session} = useAuth()

    return (
        <>
            <nav aria-label="Trainings navigation">
                <ul className="sub-nav">
                    <li><NavLink to="/trainings" end>All trainings</NavLink></li>
                    {session.role === 'TRAINEE' && <li><NavLink to="/trainings/new">New training</NavLink></li>}
                </ul>
            </nav>
            <Notice message={notice} onClose={clearNotice}/>
            <Outlet/>
        </>
    )
}
