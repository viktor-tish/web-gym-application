import {useLocation} from "react-router";

export function CurrentLocation() {
    const {pathname, search} = useLocation()
    return <output data-testid="location">{pathname}{search}</output>
}