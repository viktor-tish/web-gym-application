import Button from './Button.jsx'
import './Notice.css'

export default function Notice({message, variant = 'success', onClose}) {
    if (!message) {
        return null
    }

    return (
        <div className={`notice notice-${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
            <span>{message}</span>
            {onClose && <Button variant="secondary" onClick={onClose}>Dismiss</Button>}
        </div>
    )
}
