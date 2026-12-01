export function deferred() {
    let resolve
    let reject
    const promise = new Promise((onResolve, onReject) => {
        resolve = onResolve
        reject = onReject
    })
    return {promise, resolve, reject}
}
