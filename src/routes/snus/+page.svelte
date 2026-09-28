<script lang="ts">
    import { onMount } from "svelte";
    import { snusStore, initialize } from "./snusStore.svelte";
    import SnusFilters from "./SnusFilters.svelte";
    import SnusFooter from "./SnusFooter.svelte";

    onMount(() => {
        initialize()
    })

    const getMgClass = (n: number) => {
        return (
            n >= 20 ? 'mg-ultra-strong'
            : n >= 15 ? 'mg-very-strong'
            : n >= 9 ? 'mg-strong'
            : n >= 6.5 ? 'mg-medium'
            : n >= 3.5 ? 'mg-low'
            : 'mg-very-low'
        )
    }
</script>

<div id="SNUSJAKT">
    <SnusFilters />
    {#if snusStore.pending}
        <p>wait...</p>
    {:else if snusStore.error}
        <p>{snusStore.error}</p>
    {:else}
        <div id="table-container">
            <table>
                <thead>
                    <tr>
                        <th>type</th>
                        <th>brand</th>
                        <th>flavor</th>
                        <th>
                            <button 
                                class="no-flicker"
                                onclick={() => {
                                    if (snusStore.query.sortBy !== 'mg') snusStore.query.sortBy = 'mg'
                                    else snusStore.query.order = snusStore.query.order == 'asc' ? 'desc' : 'asc'
                                }}
                            >
                                mg
                                {#if snusStore.query.sortBy === 'mg'}
                                    ({@html snusStore.query.order === 'asc' ? '&uarr;' : '&darr;'})
                                {/if}
                            </button>
                        </th>
                        <th>
                            <button
                                class="no-flicker"
                                onclick={() => {
                                    if (snusStore.query.sortBy !== 'price') snusStore.query.sortBy = 'price'
                                    else snusStore.query.order = snusStore.query.order == 'asc' ? 'desc' : 'asc'
                                }}
                            >
                                price
                                {#if snusStore.query.sortBy === 'price'}
                                    ({@html snusStore.query.order === 'asc' ? '&uarr;' : '&darr;'})
                                {/if}
                            </button>
                        </th>
                        <th>provider</th>
                    </tr>
                </thead>
                <tbody>
                    {#each snusStore.displayedProducts as s}
                        <tr
                            onclick={() => {
                                window.open(s.url, "_blank")
                            }}
                            role="button"
                            tabindex="-1"
                        >
                            <td class="type centr">{s.vitt ? 'vitt' : 'tobaks'}</td>
                            <td class="brand centr">{s.brand}</td>
                            <td class="flavor">{s.flavor.broad} / {s.flavor.specific || s.flavor.broad}</td>
                            <td class="mg centr">
                                <span class="{getMgClass(s.mgPerPouch)}">{s.mgPerPouch}</span>
                            </td>
                            <td class="prices">
                                {#each s.prices as [price, amt]}
                                {@const isBestValue = (price === s.bestValue.price) && (amt === s.bestValue.amount)}
                                    <p>
                                        <span class:bestValue={isBestValue}>{Number(price).toFixed(2)} kr</span>
                                        for {amt}
                                        {#if isBestValue}
                                            <small>[best value]</small>
                                        {/if}
                                    </p>
                                {/each}
                            </td>
                            <td class="provider">
                                {s.provider}
                            </td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    {/if}

    <SnusFooter />
</div>

<style>
    #SNUSJAKT {
        height: 100%;
        min-width: 1000px;
        display: grid;
        grid-template-rows: auto 1fr auto;
        overflow-y: hidden;
    }
    
    #table-container {
        overflow-y: auto;
    }

    table {
        width: 100%;
    }

    thead {
        position: sticky;
        top: 0;
        background-color: var(--bg1);
        border-bottom: 3px solid var(--fg2);
    }

    .bestValue {
        color: lime;
        font-weight: bold;
        font-size: larger;
    }

    tbody tr {
        user-select: none;
        cursor: pointer;

        &:hover {
            background-color: rgba(255, 255, 255, 0.1);
        }
    }

    .centr {
        vertical-align: middle;
        text-align-last: center;
    }

    .mg {
        font-size: 1rem;

        & span {
            display: inline-block;
            border-radius: 10px;
            padding: 5px;
            display: inline-flex;
            justify-content: center;
            align-items: center;
            border-style: solid;
            border-width: 2px;

            &.mg-ultra-strong {
                border-color: #571010;
            }
            &.mg-very-strong {
                border-color: #96382b;
            }
            &.mg-strong {
                border-color: #d1910f;
            }
            &.mg-medium {
                border-color: #c8d81d;
            }
            &.mg-low {
                border-color: #338733;
            }
            &.mg-very-low {
                border-color: #3c6797;
            }
        }
    }
</style>