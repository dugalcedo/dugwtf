<script lang="ts">
    import { snusStore } from "./snusStore.svelte";
    import SnusMultiSelect from "./SnusMultiSelect.svelte";
</script>

<div id="SNUS_FILTERS">
    <SnusMultiSelect 
        label="providers"
        options={snusStore.providers}
        bind:queryArr={snusStore.query.providers}
    />
    <SnusMultiSelect 
        label="brands"
        options={snusStore.brands}
        bind:queryArr={snusStore.query.brands}
    />
    <SnusMultiSelect 
        label="flavors"
        options={snusStore.flavors}
        bind:queryArr={snusStore.query.flavors}
    />
</div>

<style>
    #SNUS_FILTERS {
        background-color: var(--bg1);
        display: flex;
        align-items: stretch;
        justify-content: center;
        gap: .5rem;
    }
</style>