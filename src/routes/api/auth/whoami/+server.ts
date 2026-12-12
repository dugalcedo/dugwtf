import { error, type RequestHandler } from "@sveltejs/kit";

export const GET: RequestHandler = async (e) => {
    const user = e.locals.user
    if (!user) return error(401, "you're not logged in")

    return Response.json({
        message: `you're logged in as ${user.displayName}`,
        data: {
            displayName: user.displayName,
            email: user.email,
            verified: user.verified
        }
    })
}
