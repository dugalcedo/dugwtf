type SnusStore = {
    pending: boolean
    error: string
    data: any
    brands: string[]
    flavors: string[]
}

export const snusStore = $state<SnusStore>({
    pending: true,
    error: "",
    data: null,
    brands: [],
    flavors: []
})

export async function initialize() {
    try {
        const res = await fetch("https://snusjakt-self.vercel.app/")
        const data = await res.json()
        console.log("snusjakt data:", data)

        // check aggregation
        if (data?.status === 'aggregating') {
            snusStore.error = 'data is being aggregated. wait a minute and refresh.'
            return
        }

        // other errors
        if (!res.ok) {
            throw new Error(data.message)
        }

        snusStore.data = data
        await initializeInputData()
    } 
    catch (error) {
        snusStore.error = `Error: ${(error as any)?.message || "unknown"}`
    }
    finally {
        snusStore.pending = false
    }
}

export async function initializeInputData() {
    // flavors
    let res = await fetch("https://snusjakt-self.vercel.app/flavors")
    let data = await res.json()
    if (!res.ok) throw new Error("failed loading flavors")
    snusStore.flavors = data.flavors

    // brands
    res = await fetch("https://snusjakt-self.vercel.app/brands")
    data = await res.json()
    if (!res.ok) throw new Error("failed loading brands")
    snusStore.brands = data.brands
}

export async function newQuery(searchParams: URLSearchParams) {
    snusStore.pending = true
    try {
        const res = await fetch(`https://snusjakt-self.vercel.app/?${searchParams.toString()}`)
        const data = await res.json()

        if (!res.ok) {
            throw new Error(data.message)
        }

        snusStore.data = data
    } 
    catch (error) {
        snusStore.error = `Error: ${(error as any)?.message || "unknown"}`
    }
    finally {
        snusStore.pending = false
    }
}