// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js"
import type { DugwtfServerError } from "$lib/server/errors"
import type { DbUser } from "$lib/server/db/schemas/user"

declare global {
	namespace App {
		interface Error {
			message: string
			data?: any
		}
		interface Locals {
			db: PostgresJsDatabase<Record<string, never>> | null
			Error: typeof DugwtfServerError
			errorStatus?: number
			user: DbUser | null
		}
		interface PageData {
			user?: {
				displayName: string
				email: string
				verified: boolean
				lastVerificationCodeSentAt?: Date
				isAdmin: boolean
			}
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
