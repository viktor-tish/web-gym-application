export default function describedBy(id, hasHint, hasError) {
    return [hasHint && `${id}-hint`, hasError && `${id}-error`].filter(Boolean).join(' ') || undefined
}
