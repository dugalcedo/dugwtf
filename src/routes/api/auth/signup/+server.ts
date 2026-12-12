import { error, type RequestHandler } from "@sveltejs/kit";
import { getPostgresDb } from "$lib/server/db/connect";
import * as z from 'zod'
import bcrypt from 'bcryptjs'
import { userTable } from "$lib/server/db/schema"
import { v4 } from "uuid";
import { or, eq } from "drizzle-orm"
import { createTokenFromUser } from "$lib/server/db/schemas/user";

const signupInputSchema = z.object({
    email: z.email().nonempty(),
    password: z.string().nonempty().min(6).max(64),
    displayName: z.string().min(3).max(64)
})

export const POST: RequestHandler = async (e) => {

    const db = getPostgresDb(true)!;

    const body = await e.request.json()

    const input = signupInputSchema.parse(body)

    const hash = bcrypt.hashSync(input.password, 5)

    let [existing] = await db.select().from(userTable)
        .where(
            or(
                eq(userTable.displayName, input.displayName),
                eq(userTable.email, input.email)
            )
        );

    if (existing) throw error(400, existing.displayName == input.displayName ? "display name taken" : "email taken");

    try {
        const [user] = await db.insert(userTable).values({
            displayName: input.displayName,
            email: input.email,
            hash: hash,
            verificationCode: v4()
        }).returning()

        const token = createTokenFromUser(user)

        e.cookies.set('token', token, { httpOnly: true, path: '/' })

        return Response.json({
            message: "user created",
            data: user.id
        }, {
            status: 201
        })
        
    } catch (err) {
        console.error(err)
        throw error(500, "something went wrong")
    }
}