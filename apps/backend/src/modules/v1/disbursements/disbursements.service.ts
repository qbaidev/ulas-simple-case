import { Injectable, NotFoundException } from "@nestjs/common"
import { eq, desc } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { disbursements } from "@repo/db/schema"

@Injectable()
export class DisbursementsService {
  async findAll() { return db.select().from(disbursements).orderBy(desc(disbursements.createdAt)) }
  async findOne(id: string) {
    const [d] = await db.select().from(disbursements).where(eq(disbursements.id, id))
    if (!d) throw new NotFoundException("Disbursement not found")
    return d
  }
  async create(data: any) {
    const [d] = await db.insert(disbursements).values({ ...data, status: "pending" }).returning()
    return d
  }
  async approve(id: string, approvedBy: string) {
    const [d] = await db.update(disbursements).set({ status: "approved", approvedBy, updatedAt: new Date() }).where(eq(disbursements.id, id)).returning()
    return d
  }
  async remove(id: string) {
    const [d] = await db.delete(disbursements).where(eq(disbursements.id, id)).returning()
    if (!d) throw new NotFoundException("Disbursement not found")
    return { id }
  }
}
