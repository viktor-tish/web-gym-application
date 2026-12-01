export function toIsoDate(date) {
    return date.toLocaleDateString('sv-SE')
}

export function todayIso() {
    return toIsoDate(new Date())
}
