import './FormField.css'

export default function FormField({id, label, hint, error, children}) {
    return (
        <div className="form-field">
            <label htmlFor={id}>{label}</label>
            {children}
            {hint && <small id={`${id}-hint`}>{hint}</small>}
            {error && <p id={`${id}-error`} className="field-error">{error}</p>}
        </div>
    )
}
