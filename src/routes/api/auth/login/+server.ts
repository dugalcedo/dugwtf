import { error, type RequestHandler } from "@sveltejs/kit";
import * as z from 'zod'
import { userTable } from "$lib/server/db/schema";
import { createTokenFromUser } from "$lib/server/db/schemas/user";
import { getPostgresDb } from "$lib/server/db/connect";
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs";

const loginInput = z.object({
    email: z.email().nonempty(),
    password: z.string().nonempty()
})

export const POST: RequestHandler = async (e) => {

    const db = getPostgresDb(true)

    const body = await e.request.json()

    const input = loginInput.parse(body)

    const [user] = await db.select().from(userTable)
        .where(eq(userTable.email, input.email))

    if (!user) return error(401, "invalid credientials")

    const validPwd = bcrypt.compareSync(input.password, user.hash)

    if (!validPwd) return error(401, "invalid credientials")

    const token = createTokenFromUser(user)
    e.cookies.set("token", token, { path: "/", httpOnly: true })

    return Response.json({
        message: "logged in",
        data: user.id
    })

}