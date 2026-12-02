import {useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import ChangePasswordForm from '../components/auth/ChangePasswordForm.jsx'
import useAuthForm from '../hooks/useAuthForm.js'
import useAuth from '../hooks/useAuth.js'
import useMountedRef from '../hooks/useMountedRef.js'
import {emptyPasswordChange, validatePasswordChange} from '../domain/authRules.js'
import '../components/auth/AuthForms.css'

export default function ChangePasswordPage() {
    const {changePassword} = useAuth()
    const navigate = useNavigate()
    const mounted = useMountedRef()

    const form = useAuthForm(emptyPasswordChange, validatePasswordChange, async (values) => {
        const result = await changePassword(values)
        if (result.ok && mounted.current) {
            navigate('/profile', {state: {notice: 'Your password was changed.'}})
        }
        return result
    })

    return (
        <Section id="change-password" title="Change Password">
            <ChangePasswordForm {...form} onCancel={() => navigate('/profile')}/>
        </Section>
    )
}
