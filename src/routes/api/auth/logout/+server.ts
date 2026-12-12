import type { RequestHandler } from "@sveltejs/kit";

export const GET: RequestHandler = (e) => {
    e.cookies.delete("token", { path: "/", httpOnly: true })
    return Response.json({ message: "you are logged out" })
}