import type { Snus } from "./snusTypes"

type SnusStore = {
    pending: boolean
    error: string
    products: Snus[]
    displayedProducts: Snus[]
    brands: string[]
    flavors: string[]
    providers: string[]
    query: {
        mgMin: number
        mgMax: number,
        brands: string[],
        flavors: string[],
        sortBy: 'price' | 'bestValue' | 'mg',
        providers: string[]
        order: 'asc' | 'desc'
        type: 'vitt' | 'tobaks' | 'both'
    },
    pagination: {
        perPage: number,
        page: number
    }
}

export const snusStore = $state<SnusStore>({
    pending: true,
    error: "",
    products: [],
    get displayedProducts() {
        return getDisplayedProducts()
    },
    brands: [],
    flavors: [],
    providers: [],
    query: {
        mgMin: 5,
        mgMax: 15,
        brands: [],
        flavors: [],
        sortBy: 'price',
        order: 'asc',
        providers: [],
        type: 'both'
    },
    pagination: {
        perPage: 25,
        page: 1
    }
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

        snusStore.products = data.products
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
    snusStore.query.flavors = data.flavors

    // brands
    res = await fetch("https://snusjakt-self.vercel.app/brands")
    data = await res.json()
    if (!res.ok) throw new Error("failed loading brands")
    snusStore.brands = data.brands
    snusStore.query.brands = data.brands

    // providers
    res = await fetch("https://snusjakt-self.vercel.app/providers")
    data = await res.json()
    if (!res.ok) throw new Error("failed loading providers")
    snusStore.providers = data.providers
    snusStore.query.providers = data.providers
}

// ----- internal -----

function getDisplayedProducts(): Snus[] {
    let copy: Snus[] = [...snusStore.products]
    
    // filter
    copy = copy.filter((s) => {
        let isFlavor = snusStore.query.flavors.includes(s.flavor.broad)
        let isBrand = snusStore.query.brands.includes(s.brand)
        let isProvider = snusStore.query.providers.includes(s.provider)

        return (
            isFlavor
            && isBrand
            && isProvider
        )
    })

    // sort
    copy.sort((a, b) => {
        let va = 0
        let vb = 0

        if (snusStore.query.sortBy === 'mg') {
            va = a.mgPerPouch
            vb = b.mgPerPouch
        }

        else if (snusStore.query.sortBy == 'price') {
            va = a.prices[0]?.[0] ?? 0
            vb = b.prices[0]?.[0] ?? 0
        }

        return (snusStore.query.order=='asc') ? (va-vb) : (vb-va)
    })

    return copy
}