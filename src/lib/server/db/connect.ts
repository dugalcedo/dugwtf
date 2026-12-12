import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import { DATABASE_URL } from '$env/static/private'
import { userTable } from './schema';
import { DugwtfServerError } from '../errors'

let db: PostgresJsDatabase | null = null;

export function connectToPostgresqlDb() {
    try {
        db = drizzle(DATABASE_URL)
        console.log('connected to postgresql database')
        return db
    } catch (error) {
        console.error('failed connecting to postgresql database:', error)
        return null
    }
}

export function getPostgresDb(required: true): PostgresJsDatabase
export function getPostgresDb(required?: boolean): PostgresJsDatabase | null
export function getPostgresDb(required = false): PostgresJsDatabase | null {
    if (db) return db;
    db = connectToPostgresqlDb()
    if (!db && required) throw new DugwtfServerError({
        status: 503,
        serverMessage: "Database down",
        clientMessage: "Database down"
    })
    return db
}

export function keepDbAlive() {
    const test = async () => {
        try {
            const db = getPostgresDb()
            console.log("keeping db alive... db truthy: ", !!db)
            if (db) {
                const [user] = await db.select()
                    .from(userTable)
                    .limit(1)
                console.log("user:", user?.displayName)
            }
        } catch (error) {
            console.log("failed testing user select")
            console.error(error)
        }
    }

    test()

    setInterval(test, 6 * 60 * 60 * 1000);
}