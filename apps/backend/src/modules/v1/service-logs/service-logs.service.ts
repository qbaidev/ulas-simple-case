import { Injectable, NotFoundException } from "@nestjs/common"
import { eq, desc } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { serviceLogs, lawyers } from "@repo/db/schema"

@Injectable()
export class ServiceLogsService {
  async findAll(lawyerId?: string, caseId?: string) {
    const all = await db.select().from(serviceLogs).orderBy(desc(serviceLogs.createdAt))
    let result = all
    if (lawyerId) result = result.filter(l => l.lawyerId === lawyerId)
    if (caseId) result = result.filter(l => l.caseId === caseId)
    return result
  }
  async findOne(id: string) {
    const [log] = await db.select().from(serviceLogs).where(eq(serviceLogs.id, id))
    if (!log) throw new NotFoundException("Service log not found")
    return log
  }
  async create(data: any) {
    const [log] = await db.insert(serviceLogs).values({ ...data, submissionStatus: "pending" }).returning()
    return log
  }
  async approve(id: string, reviewedBy: string) {
    const [log] = await db.update(serviceLogs).set({ submissionStatus: "approved", reviewedBy, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(serviceLogs.id, id)).returning()
    if (!log) throw new NotFoundException("Log not found")
    // Update lawyer's total hours
    const lawyerLogs = await db.select().from(serviceLogs).where(eq(serviceLogs.lawyerId, log.lawyerId))
    const totalHours = lawyerLogs.filter(l => l.submissionStatus === "approved").reduce((sum, l) => sum + parseFloat(String(l.hoursRendered ?? "0")), 0)
    await db.update(lawyers).set({ hoursRendered: String(totalHours), complianceStatus: totalHours >= 60 ? "compliant" : "in_progress", updatedAt: new Date() }).where(eq(lawyers.id, log.lawyerId))
    return log
  }
  async reject(id: string, remarks: string, reviewedBy: string) {
    const [log] = await db.update(serviceLogs).set({ submissionStatus: "rejected", remarks, reviewedBy, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(serviceLogs.id, id)).returning()
    return log
  }
  async remove(id: string) {
    const [log] = await db.delete(serviceLogs).where(eq(serviceLogs.id, id)).returning()
    if (!log) throw new NotFoundException("Log not found")
    return { id }
  }
}
