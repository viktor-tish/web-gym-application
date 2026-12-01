import {useState} from 'react'
import {Link, Navigate, useNavigate} from 'react-router'
import Section from '../components/ui/Section.jsx'
import Button from '../components/ui/Button.jsx'
import RegistrationForm from '../components/auth/RegistrationForm.jsx'
import useAuthForm from '../hooks/useAuthForm.js'
import useAuth from '../hooks/useAuth.js'
import {emptyRegistration, validateRegistration} from '../domain/authRules.js'
import '../components/auth/AuthForms.css'

export default function RegisterPage() {
    const {session, register, login} = useAuth()
    const navigate = useNavigate()
    const [credentials, setCredentials] = useState(null)
    const [signingIn, setSigningIn] = useState(false)
    const [signInError, setSignInError] = useState('')

    const form = useAuthForm(emptyRegistration, validateRegistration, async (values) => {
        const result = await register(values)
        if (result.ok) {
            setCredentials(result.credentials)
        }
        return result
    })

    async function handleContinue() {
        setSigningIn(true)
        setSignInError('')
        const result = await login(credentials)
        if (result.ok) {
            navigate('/', {replace: true})
        } else {
            setSigningIn(false)
            setSignInError(result.message)
        }
    }

    if (session && !credentials) {
        return <Navigate to="/" replace/>
    }

    if (credentials) {
        return (
            <Section id="register" title="Registration completed">
                <p>Save your credentials: the password is shown only once.</p>
                {signInError && <p className="form-error" role="alert">{signInError}</p>}
                <article className="details-card credentials">
                    <dl className="details-list">
                        <dt>Username</dt>
                        <dd>{credentials.username}</dd>
                        <dt>Password</dt>
                        <dd>{credentials.password}</dd>
                    </dl>
                </article>
                <Button disabled={signingIn} onClick={handleContinue}>
                    {signingIn ? 'Signing in…' : 'Continue to my account'}
                </Button>
            </Section>
        )
    }

    return (
        <Section id="register" title="Register as a trainee">
            <p>The username and password are generated after registration.</p>
            <RegistrationForm {...form}/>
            <p>Already registered? <Link to="/login">Sign in</Link></p>
        </Section>
    )
}
