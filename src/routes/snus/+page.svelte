<script lang="ts">
    import { onMount } from "svelte";
    import { snusStore, initialize } from "./snusStore.svelte";
    import SnusFilters from "./SnusFilters.svelte";

    onMount(() => {
        initialize()
    })
</script>

<div id="SNUSJAKT">
    {#if snusStore.pending}
        <p>wait...</p>
    {:else if snusStore.error}
        <p>{snusStore.error}</p>
    {:else}
        <SnusFilters />
        <table>
            <thead>
                <tr>
                    <th>type</th>
                    <th>brand</th>
                    <th>mg per pouch</th>
                    <th>flavor</th>
                    <th>prices</th>
                    <th>buy</th>
                </tr>
            </thead>
            <tbody>
                {#each snusStore.data.products as s}
                    <tr>
                        <th class="type">{s.vitt ? 'vitt' : 'tobaks'}</th>
                        <th class="brand">{s.brand}</th>
                        <th class="mg">{s.mgPerPouch}</th>
                        <th class="flavor">{s.flavor.broad} / {s.flavor.specific || s.flavor.broad}</th>
                        <th class="prices">
                            {#each s.prices as [price, amt]}
                            {@const isBestValue = (price === s.bestValue.price) && (amt === s.bestValue.amount)}
                                <p class:bestValue={isBestValue}>{price} SEK for {amt}</p>
                            {/each}
                        </th>
                        <th class="url">
                            <a href="{s.url}" target="_blank" class="no-flicker">{s.provider}</a>
                        </th>
                    </tr>
                {/each}
            </tbody>
        </table>
    {/if}
</div>

<style>
    table {
        font-size: .7rem !important;
    }

    .bestValue {
        color: lime;

        &::after {
            content: "*";
        }
    }

    .url a {
        display: inline-block;
        padding: 1.5rem 0;

        &:hover {
            background-color: rgba(255, 255, 255, 0.2);
        }
    }
</style>