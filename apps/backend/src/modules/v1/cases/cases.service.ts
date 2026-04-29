import { Injectable, NotFoundException } from "@nestjs/common"
import { eq, desc } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { cases } from "@repo/db/schema"

@Injectable()
export class CasesService {
  private genCaseNumber() { return `ULAS-${Date.now().toString().slice(-8)}` }

  async findAll(status?: string, lawyerId?: string) {
    const all = await db.select().from(cases).orderBy(desc(cases.createdAt))
    let result = all
    if (status) result = result.filter(c => c.status === status)
    if (lawyerId) result = result.filter(c => c.lawyerId === lawyerId)
    return result
  }
  async findOne(id: string) {
    const [c] = await db.select().from(cases).where(eq(cases.id, id))
    if (!c) throw new NotFoundException("Case not found")
    return c
  }
  async create(data: any) {
    const [c] = await db.insert(cases).values({ ...data, caseNumber: this.genCaseNumber(), status: "open" }).returning()
    return c
  }
  async update(id: string, data: any) {
    const [c] = await db.update(cases).set({ ...data, updatedAt: new Date() }).where(eq(cases.id, id)).returning()
    if (!c) throw new NotFoundException("Case not found")
    return c
  }
  async remove(id: string) {
    const [c] = await db.delete(cases).where(eq(cases.id, id)).returning()
    if (!c) throw new NotFoundException("Case not found")
    return { id }
  }
  async getStats() {
    const all = await db.select().from(cases)
    return { total: all.length, open: all.filter(c => c.status === "open").length, active: all.filter(c => c.status === "active").length, closed: all.filter(c => c.status === "closed").length, terminated: all.filter(c => c.status === "terminated").length }
  }
}
