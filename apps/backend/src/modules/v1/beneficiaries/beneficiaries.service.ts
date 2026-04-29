import { Injectable, NotFoundException } from "@nestjs/common"
import { eq, desc } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { qualifiedBeneficiaries } from "@repo/db/schema"

@Injectable()
export class BeneficiariesService {
  async findAll(status?: string) {
    const all = await db.select().from(qualifiedBeneficiaries).orderBy(desc(qualifiedBeneficiaries.createdAt))
    if (status) return all.filter(b => b.status === status)
    return all
  }
  async findOne(id: string) {
    const [b] = await db.select().from(qualifiedBeneficiaries).where(eq(qualifiedBeneficiaries.id, id))
    if (!b) throw new NotFoundException("Beneficiary not found")
    return b
  }
  async create(data: any) {
    const [b] = await db.insert(qualifiedBeneficiaries).values({ ...data, status: "pending" }).returning()
    return b
  }
  async update(id: string, data: any) {
    const [b] = await db.update(qualifiedBeneficiaries).set({ ...data, updatedAt: new Date() }).where(eq(qualifiedBeneficiaries.id, id)).returning()
    if (!b) throw new NotFoundException("Beneficiary not found")
    return b
  }
  async approve(id: string, reviewedBy: string) {
    const [b] = await db.update(qualifiedBeneficiaries).set({ status: "active", reviewedBy, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(qualifiedBeneficiaries.id, id)).returning()
    return b
  }
  async reject(id: string, remarks: string, reviewedBy: string) {
    const [b] = await db.update(qualifiedBeneficiaries).set({ status: "rejected" as any, rejectionRemarks: remarks, reviewedBy, reviewedAt: new Date(), updatedAt: new Date() }).where(eq(qualifiedBeneficiaries.id, id)).returning()
    return b
  }
  async remove(id: string) {
    const [b] = await db.delete(qualifiedBeneficiaries).where(eq(qualifiedBeneficiaries.id, id)).returning()
    if (!b) throw new NotFoundException("Beneficiary not found")
    return { id }
  }
  async getStats() {
    const all = await db.select().from(qualifiedBeneficiaries)
    return { total: all.length, pending: all.filter(b => b.status === "pending").length, active: all.filter(b => b.status === "active").length, terminated: all.filter(b => b.status === "terminated").length }
  }
}
