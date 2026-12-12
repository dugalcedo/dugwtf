import "./lib/server/env"
import type { Handle, HandleServerError } from "@sveltejs/kit"
import dayjs from "dayjs"
import { getPostgresDb, keepDbAlive } from "$lib/server/db/connect"
import { DugwtfServerError } from "$lib/server/errors"
import { ZodError } from "zod"
import { JWT_SECRET } from "$env/static/private"
import { userTable } from "$lib/server/db/schema"
import { eq } from "drizzle-orm"
import jwt from "jsonwebtoken"

keepDbAlive()

const getUserFromToken = async (token: string | undefined, db: App.Locals["db"]) => {
    if (!token || !db) return null
    try {
        const parsed = jwt.verify(token, JWT_SECRET) as { displayName: string }
        const [user] = await db.select().from(userTable).where(
            eq(userTable.displayName, parsed.displayName)
        )
        return user ?? null
    } catch {
        return null
    }
}

export const handle: Handle = async ({ event, resolve }) => {
    const now = dayjs()
    console.log(`[${now.format("YY-MM-DD HH:mm")}] ${event.request.method} ${event.request.url}`)
    event.locals.db = getPostgresDb()
    event.locals.Error = DugwtfServerError;
    event.locals.user = await getUserFromToken(event.cookies.get("token"), event.locals.db)
    const res = await resolve(event)

    // handleError can't set the status, so it leaves it here for us
    if (event.locals.errorStatus) {
        return new Response(res.body, {
            status: event.locals.errorStatus,
            statusText: res.statusText,
            headers: res.headers
        })
    }

    return res
}


export const handleError: HandleServerError = async ({ error, event }) => {
    if (error instanceof DugwtfServerError) {
        console.error(`[${error.status}] ${event.url.pathname}: ${error.serverMessage}`, error.data ?? "")
        event.locals.errorStatus = error.status
        return error.json
    }

    if (error instanceof ZodError) {
        console.error(`[400] ${event.url.pathname}: validation failed`, error.issues)
        event.locals.errorStatus = 400
        return {
            message: "Invalid input",
            data: error.issues.map(i => ({ path: i.path.map(String).join("."), message: i.message }))
        }
    }

    // providing handleError turns off SvelteKit's default logging
    console.error(error)
}