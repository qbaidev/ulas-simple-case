import "dotenv/config"

import { createDBClient } from "./client.js"
import { schema } from "./schema.js"

export const db = createDBClient()
export { schema }
