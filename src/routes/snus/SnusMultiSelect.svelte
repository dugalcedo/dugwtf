<script lang="ts">
    import { onMount } from "svelte";
    import ButtonWithModal from "../../components/ui-thingies/ButtonWithModal.svelte";

    type Props = {
        label: string
        options: string[]
        queryArr: string[]
    }

    let {
        label,
        options,
        queryArr = $bindable(),
    }: Props = $props()


    const [selected, unselected] = $derived.by(() => {
        const selected: string[] = []
        const unselected: string[] = []
        for (const o of options) {
            if (queryArr.includes(o)) selected.push(o)
            else unselected.push(o)
        }
        return [selected, unselected]
    })

    const [displayedSelected, displayedUnselected] = $derived.by(() => {
        return [
            listStr(selected),
            listStr(unselected),
        ]
    })

    // --- handlers

    function select(o: string) {
        queryArr.push(o)
    }

    function deselect(o: string) {
        queryArr.splice(queryArr.indexOf(o), 1)
    }


    // --- helpers

    function listStr(strings: string[], limit = 3) {
        let newStrs: string[] = strings.slice(0, limit)
        if (strings.length > limit) newStrs.push(`and ${strings.length-limit} more...`)
        return newStrs
    }


</script>

<div class="snus-multi-select">
    <ButtonWithModal buttonProps={{
        class: "no-flicker",
        style: `
            max-width: 150px;
            padding: 0;
            display: flex;
            flex-direction: column;
        `
    }}>
        {#snippet button()}
            <span class="button-label" style="
                padding: .25rem;
                font-size: .9rem;
                background-color: var(--hl);
                color: var(--bg);
                width: 100%;
            ">
                {label}
            </span>
            <ul style="
                list-style-type: none;
                padding: .25rem;
                font-size: .7rem;
            ">
                {#each displayedSelected as str}
                    <li>{str}</li>
                {/each}
            </ul>
        {/snippet}
        {#snippet modal()}
            <div class="body">
                <div class="modal-controls">
                    <button class="no-flicker" onclick={() => queryArr = []}>
                        none
                    </button>
                    <button class="no-flicker" onclick={() => queryArr = [...options]}>
                        all
                    </button>
                </div>
                <ul class="option-list">
                    {#each options as o}
                    {@const unselected = !queryArr.includes(o)}
                        <li>
                            <button 
                                class="no-flicker" 
                                class:unselected={unselected}
                                onclick={() => {
                                    if (unselected) select(o)
                                    else deselect(o)
                                }}
                            >
                                {o}
                            </button>
                        </li>
                    {/each}
                </ul>
            </div>
        {/snippet}
    </ButtonWithModal>
</div>


<style>
    .snus-multi-select {
        height: 100%;
        display: flex;
    }

    .option-list {
        max-height: 80vh;
        overflow-y: auto;
        list-style-type: none;
        padding: 0.25rem;

        & button {
            background-color: var(--hl);
            color: var(--bg);
            width: 100%;
        }
    }

    .unselected {
        filter: grayscale(1);
        border: 0;
    }

    .modal-controls {
        display: flex;
        & > * {
            flex-grow: 1;
        }
    }
</style>
