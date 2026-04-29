import { Injectable } from "@nestjs/common"
import { desc } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { auditLogs } from "@repo/db/schema"

@Injectable()
export class AuditLogsService {
  async findAll() { return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)) }
  async create(data: any) {
    const [log] = await db.insert(auditLogs).values(data).returning()
    return log
  }
}
