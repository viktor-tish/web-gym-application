import './Button.css'

export default function Button({children, type = 'button', variant = 'primary', disabled = false, onClick, ...rest}) {
    return (
        <button
            type={type}
            className={`app-button app-button-${variant}`}
            disabled={disabled}
            onClick={onClick}
            {...rest}
        >
            {children}
        </button>
    )
}
