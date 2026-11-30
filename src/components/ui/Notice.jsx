import Button from './Button.jsx'
import './Notice.css'

export default function Notice({message, onClose}) {
    if (!message) {
        return null
    }

    return (
        <div className="notice" role="status">
            <span>{message}</span>
            <Button variant="secondary" onClick={onClose}>Dismiss</Button>
        </div>
    )
}
