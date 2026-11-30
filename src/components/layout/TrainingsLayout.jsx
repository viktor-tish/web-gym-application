import {NavLink, Outlet} from 'react-router'
import Notice from '../ui/Notice.jsx'
import useTrainings from '../../hooks/useTrainings.js'
import './TrainingsLayout.css'

export default function TrainingsLayout() {
    const {notice, clearNotice} = useTrainings()

    return (
        <>
            <nav aria-label="Trainings navigation">
                <ul className="sub-nav">
                    <li><NavLink to="/trainings" end>All trainings</NavLink></li>
                    <li><NavLink to="/trainings/new">New training</NavLink></li>
                </ul>
            </nav>
            <Notice message={notice} onClose={clearNotice}/>
            <Outlet/>
        </>
    )
}
