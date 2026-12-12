/*
    usage example

        type FormState = {
            username: string
            email: string
            pwd1: string
            pwd2: string
        }

        const form = createDugForm<FormState>({
            state: {
                username: "",

            }
        })
*/


type DugFormInit<
    State extends Record<string, any>,
    Sanitized extends State = State
> = {
    state: State
    sanitize?: (state: State) => Sanitized | Promise<Sanitized>
    validate?: (sanitized: Sanitized) => void | Promise<void>
    onSubmit: (sanitized: Sanitized) => any | Promise<any>
    onSuccess?: (result: any) => void | Promise<void>
    onFailure?: (error: unknown) => void | Promise<void>
}


export const createDugForm = <
    State extends Record<string, any>,
    Sanitized extends State = State
>(init: DugFormInit<State, Sanitized>) => {

    const formState = $state(structuredClone(init.state))
    let disabled = $state(false)

    const errors: Record<string, string> = $state({});
    let submitError: string = $state("")
    const resetErrors = () => {
        submitError = ""
        for (const key in errors) delete errors[key];
    }
    const handle = (form: HTMLFormElement) => {
        // --- form helpers ---
        const setDisabled = (bool: boolean) => {
            disabled = bool
            const elements = form.querySelectorAll("input, select, textarea, button")
            for (const element of elements) {
                if (bool) {
                    element.setAttribute("disabled", "true")
                }
                else {
                    element.removeAttribute("disabled")
                }
            }
        }

        // --- submit handler ---
        form.onsubmit = async (e) => {
            e.preventDefault()
            setDisabled(true);
            resetErrors()
            const san: Sanitized = init.sanitize ? (await init.sanitize(formState)) : $state.snapshot(formState) as Sanitized;
            await init.validate?.(san);

            if (Object.keys(errors).length) {
                submitError ||= "error"
                setDisabled(false)
                return
            }

            try {
                const result = await init.onSubmit(san)
                await init.onSuccess?.(result)
            } catch (error) {
                submitError = (error as any)?.message || "error";
                await init.onFailure?.(error)
            } finally {
                setDisabled(false)
            }
        }
    }

    return {
        state: formState,
        errors,
        get submitError() { return submitError },
        get disabled() { return disabled },
        handle,
        resetErrors
    }
}