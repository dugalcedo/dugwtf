import { error, type RequestHandler } from "@sveltejs/kit";
import { ADMIN_PASSWORD } from "$lib/server/env";
import { getPostgresDb } from "$lib/server/db/connect";
import { userTable } from "$lib/server/db/schema"
import { eq } from "drizzle-orm"
import bcrypt from "bcryptjs"

// admin route
export const GET: RequestHandler = async (e) => {
    const params = new URL(e.request.url).searchParams
    const admin = params.get('admin')
    if (admin !== ADMIN_PASSWORD) return error(404, "not found");
    const email = params.get('email')??""
    if (email.length < 6) return error(400, "invalid email")
    const newpwd = params.get('newpwd')??""
    if (newpwd.length < 6 || newpwd.length > 100) return error(400, "invalid newpwd length");
    const hash = bcrypt.hashSync(newpwd, 5)
    const db = getPostgresDb(true)
    const [user] = await db.select().from(userTable).where(
        eq(userTable.email, email)
    )
    if (!user) return error(404, "email returned no match");
    await db.update(userTable)
        .set({ hash })
        .where(eq(userTable.email, email));
    return Response.json({
        message: `updated password for ${user.displayName}`
    })    
}