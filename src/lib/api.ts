const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8002"


export async function apiGet<T>(path: string): Promise<T> {
    const res = await fetch(path, { headers: { accept: "*/*" } })
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)
    return (await res.json()) as T
}

export async function apiPost<T, B>(path: string, body: B): Promise<T> {
    const res = await fetch(path, {
        method: "POST",
        headers: {
            accept: "application/json",
            "content-type": "application/json",
        },
        body: JSON.stringify(body),
    })
    if (!res.ok) {
        const txt = await res.text().catch(() => "")
        throw new Error(`HTTP ${res.status} ${res.statusText}${txt ? ` — ${txt}` : ""}`)
    }
    return (await res.json()) as T
}