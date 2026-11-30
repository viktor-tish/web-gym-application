import {useState} from 'react'
import {ProfileContext} from './ProfileContext.js'
import {hasErrors} from '../domain/trainingRules.js'
import {validateProfile} from '../domain/profileRules.js'
import {trainee} from '../data/trainee.js'

export default function ProfileProvider({children}) {
    const [profile, setProfile] = useState(trainee)
    const [notice, setNotice] = useState('')

    function update(values) {
        const errors = validateProfile(values)
        if (hasErrors(errors)) {
            return {ok: false, errors}
        }

        setProfile((previous) => ({
            ...previous,
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            dateOfBirth: values.dateOfBirth,
            address: values.address.trim(),
            isActive: values.isActive,
        }))
        setNotice('Profile was updated.')
        return {ok: true}
    }

    const value = {
        profile,
        update,
        notice,
        clearNotice: () => setNotice(''),
    }

    return (
        <ProfileContext.Provider value={value}>
            {children}
        </ProfileContext.Provider>
    )
}
