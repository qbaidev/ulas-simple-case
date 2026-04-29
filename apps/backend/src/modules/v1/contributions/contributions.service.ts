import { Injectable, NotFoundException } from "@nestjs/common"
import { eq, desc } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { financialContributions } from "@repo/db/schema"

@Injectable()
export class ContributionsService {
  async findAll(lawyerId?: string) {
    const all = await db.select().from(financialContributions).orderBy(desc(financialContributions.createdAt))
    if (lawyerId) return all.filter(c => c.lawyerId === lawyerId)
    return all
  }
  async findOne(id: string) {
    const [c] = await db.select().from(financialContributions).where(eq(financialContributions.id, id))
    if (!c) throw new NotFoundException("Contribution not found")
    return c
  }
  async create(data: any) {
    const ratePerHour = 1000 // PHP 1000 per equivalent hour (Board-fixed rate)
    const equivalentHours = parseFloat(data.amount) / ratePerHour
    const receiptNumber = `ULAS-REC-${Date.now().toString().slice(-8)}`
    const [c] = await db.insert(financialContributions).values({
      ...data, equivalentHours: String(equivalentHours), rateApplied: String(ratePerHour),
      receiptNumber, remittanceStatus: "pending", compliancePeriod: "2025-2027",
    }).returning()
    return c
  }
  async acknowledge(id: string) {
    const [c] = await db.update(financialContributions).set({ remittanceStatus: "acknowledged", updatedAt: new Date() }).where(eq(financialContributions.id, id)).returning()
    return c
  }
  async remove(id: string) {
    const [c] = await db.delete(financialContributions).where(eq(financialContributions.id, id)).returning()
    if (!c) throw new NotFoundException("Contribution not found")
    return { id }
  }
  async getFundBalance() {
    const all = await db.select().from(financialContributions)
    const total = all.reduce((sum, c) => sum + parseFloat(String(c.amount ?? "0")), 0)
    return { totalContributions: total, count: all.length }
  }
}
