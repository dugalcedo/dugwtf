<script lang="ts">
    import { snusStore, newQuery } from "./snusStore.svelte";

    let brandSelectValue = $state([""])
    let flavorSelectValue = $state([""])
    let minMg = $state(0)
    let maxMg = $state(15)

    const handleSubmit = () => {
        const searchParams = new URLSearchParams()
        searchParams.set('sortBy', 'price')
        searchParams.set('order', 'asc')
        searchParams.set('order', 'asc')
        if (brandSelectValue.length && !brandSelectValue.includes("")) {
            searchParams.set('brands', brandSelectValue.join(','))
        }
        if (flavorSelectValue.length && !flavorSelectValue.includes("")) {
            searchParams.set('flavors', flavorSelectValue.join(','))
        }
        searchParams.set('minMg', minMg.toString())
        searchParams.set('maxMg', maxMg.toString())

        newQuery(searchParams)
    }
</script>

<form onsubmit={e => {
    e.preventDefault()
    handleSubmit()
}}>
    <div class="head">
        <h4>filter</h4>
    </div>
    <div class="body">
        <label>
            <span>brand(s)</span>
            <select bind:value={brandSelectValue} multiple>
                <option value="">ALL</option>
                {#each snusStore.brands as brand}
                    <option value={brand}>{brand}</option>
                {/each}
            </select>
        </label>
        
        <label>
            <span>flavor(s)</span>
            <select bind:value={flavorSelectValue} multiple>
                <option value="">ALL</option>
                {#each snusStore.flavors as flavor}
                    <option value={flavor}>{flavor}</option>
                {/each}
            </select>
        </label>
        
        <label>
            <span>mg min</span>
            <input bind:value={minMg} min=0 max=50 step=1 type="number">
        </label>
        
        <label>
            <span>mg max</span>
            <input bind:value={maxMg} min=0 max=50 step=1 type="number">
        </label>
        
        <button type="submit">
            filter
        </button>
    </div>
</form>