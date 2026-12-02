import {Link, Navigate, useLocation, useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import Notice from '../components/ui/Notice.jsx'
import LoginForm from '../components/auth/LoginForm.jsx'
import useAuthForm from '../hooks/useAuthForm.js'
import useAuth from '../hooks/useAuth.js'
import {emptyLogin, validateLogin} from '../domain/authRules.js'
import {dataSource} from '../config.js'
import '../components/auth/AuthForms.css'

export default function LoginPage() {
    const {session, login, notice, clearNotice} = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const target = location.state?.from ?? '/'

    const form = useAuthForm(emptyLogin, validateLogin, async (values) => {
        const result = await login(values)
        if (result.ok) {
            navigate(target, {replace: true})
        }
        return result
    })

    if (session) {
        return <Navigate to={target} replace/>
    }

    return (
        <Section id="login" title="Sign in">
            <Notice message={notice} onClose={clearNotice}/>
            {dataSource === 'mock' && <p>Demo accounts: john.smith (trainee) or alex.powers (trainer), password password123</p>}
            <LoginForm {...form}/>
            <p>No account yet? <Link to="/register">Register as a trainee</Link></p>
        </Section>
    )
}
