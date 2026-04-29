import { Injectable, NotFoundException } from "@nestjs/common"
import { eq, desc, sql, like, or } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { lawyers } from "@repo/db/schema"

@Injectable()
export class LawyersService {
  async findAll(search?: string) {
    const result = await db.select().from(lawyers).orderBy(desc(lawyers.createdAt))
    if (search) return result.filter((l: any) => (l as any).fullName.toLowerCase().includes(search.toLowerCase()) || l.ibpNumber.includes(search))
    return result
  }

  async findOne(id: string) {
    const [lawyer] = await db.select().from(lawyers).where(eq(lawyers.id, id))
    if (!lawyer) throw new NotFoundException("Lawyer not found")
    return lawyer
  }

  async create(data: any) {
    const [lawyer] = await db.insert(lawyers).values({
      ibpNumber: data.ibpNumber,
      fullName: data.fullName,
      firmOrganization: data.firmOrganization,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      region: data.region,
      complianceStatus: data.complianceStatus ?? "in_progress",
      verificationStatus: data.verificationStatus ?? "pending",
      exclusionStatus: data.exclusionStatus ?? false,
      notes: data.notes,
    }).returning()
    return lawyer
  }

  async update(id: string, data: any) {
    const [lawyer] = await db.update(lawyers).set({ ...data, updatedAt: new Date() }).where(eq(lawyers.id, id)).returning()
    if (!lawyer) throw new NotFoundException("Lawyer not found")
    return lawyer
  }

  async remove(id: string) {
    const [lawyer] = await db.delete(lawyers).where(eq(lawyers.id, id)).returning()
    if (!lawyer) throw new NotFoundException("Lawyer not found")
    return { id }
  }

  async getStats() {
    const all = await db.select().from(lawyers)
    return {
      total: all.length,
      compliant: all.filter(l => l.complianceStatus === "compliant").length,
      inProgress: all.filter(l => l.complianceStatus === "in_progress").length,
      deficient: all.filter(l => l.complianceStatus === "deficient").length,
      excluded: all.filter(l => l.exclusionStatus).length,
      pending: all.filter(l => l.verificationStatus === "pending").length,
    }
  }
}
