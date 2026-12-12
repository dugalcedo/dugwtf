type UserData = {
    displayName: string
    email: string
    verified: boolean
}

type AuthStore = {
    user?: UserData
    checking: boolean
}


export const authStore: AuthStore = $state({
    checking: true
})

export async function checkCookie() {
    const res = await fetch("/api/auth/whoami")
    try {
        const data = await res.json()
        if (data.data) authStore.user = data.data;
    } catch (_) {
        console.warn("not logged in")
    } finally {
        authStore.checking = false
    }
}
