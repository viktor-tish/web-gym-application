import {NavLink, Outlet} from 'react-router'
import './TrainingsLayout.css'

export default function TrainingsLayout() {
    return (
        <>
            <nav aria-label="Trainings navigation">
                <ul className="sub-nav">
                    <li><NavLink to="/trainings" end>All trainings</NavLink></li>
                    <li><NavLink to="/trainings/new">New training</NavLink></li>
                </ul>
            </nav>
            <Outlet/>
        </>
    )
}
