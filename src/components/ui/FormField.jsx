import './FormField.css'

export default function FormField({id, label, hint, children}) {
    return (
        <div className="form-field">
            <label htmlFor={id}>{label}</label>
            {children}
            {hint && <small id={`${id}-hint`}>{hint}</small>}
        </div>
    )
}
