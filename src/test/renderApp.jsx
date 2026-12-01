import {MemoryRouter} from 'react-router'
import {render} from '@testing-library/react'
import App from '../App.jsx'
import {CurrentLocation} from "./currentLocation.jsx";

export function renderApp(path = '/') {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <App/>
            <CurrentLocation/>
        </MemoryRouter>,
    )
}
