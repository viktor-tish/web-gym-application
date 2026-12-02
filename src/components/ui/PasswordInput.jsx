import {useState} from 'react'
import './PasswordInput.css'

export default function PasswordInput({label = 'password', ...inputProps}) {
    const [visible, setVisible] = useState(false)
    const action = visible ? 'Hide' : 'Show'

    return (
        <div className="password-input">
            <input {...inputProps} type={visible ? 'text' : 'password'}/>
            <button
                type="button"
                className="password-toggle"
                aria-label={`${action} ${label}`}
                aria-controls={inputProps.id}
                onClick={() => setVisible((value) => !value)}
            >
                {action}
            </button>
        </div>
    )
}
