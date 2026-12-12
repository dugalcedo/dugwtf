<script lang="ts">
    import { authStore } from "../authStore.svelte";
    import { createDugForm } from "$lib/components/forms/dugForm.svelte";
    import Verify from "./Verify.svelte";

    let formType = $state("login")

    const form = createDugForm({
        state: {
            displayName: "",
            email: "",
            password: "",
            password2: ""
        },
        validate() {
            if (
                formType == "signup"
                && (form.state.password != form.state.password2)
            ) form.errors.pwd = "passwords must match";
        },
        async onSubmit() {
            const res = await fetch(`/api/auth/${formType}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form.state)
            })
            if (!res.ok) {
                const body = await res.json().catch(() => null);
                throw new Error(body?.message || res.statusText);
            }
            window.location.reload();
        }
    })
    
</script>

<div id="auth">
    {#if authStore.checking}
        <p>loading...</p>
    {:else if !authStore.user}
        <form use:form.handle>
            <div class="head">
                <h3>Dug's Authentication Form</h3>
            </div>
            <div class="body">
                <div class="field">
                    <label for="email">Email</label>
                    <div>
                        <input type="email" id="email" bind:value={form.state.email} required autocomplete="email">
                    </div>
                </div>
                <div class="field">
                    <label for="password">Password</label>
                    <div>
                        <input type="password" id="password" bind:value={form.state.password} required minlength="6" maxlength="64" autocomplete="current-password">
                    </div>
                </div>
                {#if formType === "signup"}
                    <div class="field">
                        <label for="password">Repeat password</label>
                        <div>
                            <input type="password" id="password2" bind:value={form.state.password2} required minlength="6" maxlength="64" autocomplete="current-password">
                            <span>{form.errors.pwd}</span>
                        </div>
                    </div>
                    <div class="field">
                        <label for="displayName">Display name</label>
                        <div>
                            <input type="text" id="displayName" bind:value={form.state.displayName} required minlength="3" maxlength="64" autocomplete="username">
                        </div>
                    </div>
                {/if}
            </div>
            <div class="foot">
                {#if formType === 'signup'}
                    <p>Already have an account? <button type="button" onclick={() => formType = 'login'}>Log in</button></p>
                {:else}
                    <p>Don't have an account yet? <button type="button" onclick={() => formType = 'signup'}>Sign up</button></p>
                {/if}
                <button type="submit">Submit</button>
                <span>{form.submitError}</span>
            </div>
        </form>        
    {:else}
        {#if !authStore.user.verified}
            <Verify />
        {/if}
        <button onclick={async () => {
            const res = await fetch("/api/auth/logout")
            window.location.reload()
        }}>
            Log out
        </button>
    {/if}
</div>
