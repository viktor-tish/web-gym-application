import Button from './Button.jsx'
import './LoadState.css'

export default function LoadState({status, error, label, onRetry}) {
    if (status === 'loading') {
        return <p className="load-state" role="status">Loading {label}…</p>
    }

    if (status === 'error') {
        return (
            <div className="load-state load-state-error" role="alert">
                <p>Could not load {label}. {error?.message}</p>
                <Button variant="secondary" onClick={onRetry}>Retry</Button>
            </div>
        )
    }

    return null
}
