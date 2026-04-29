import { Injectable, NotFoundException } from "@nestjs/common"
import { eq, desc } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { certificates } from "@repo/db/schema"

@Injectable()
export class CertificatesService {
  async findAll(lawyerId?: string) {
    const all = await db.select().from(certificates).orderBy(desc(certificates.createdAt))
    if (lawyerId) return all.filter(c => c.lawyerId === lawyerId)
    return all
  }
  async findOne(id: string) {
    const [c] = await db.select().from(certificates).where(eq(certificates.id, id))
    if (!c) throw new NotFoundException("Certificate not found")
    return c
  }
  async create(data: any) {
    const certNumber = `ULAS-CERT-${data.type?.toUpperCase()?.slice(0, 3) ?? "GEN"}-${Date.now().toString().slice(-8)}`
    const [c] = await db.insert(certificates).values({ ...data, certificateNumber: certNumber, status: "issued" }).returning()
    return c
  }
  async remove(id: string) {
    const [c] = await db.delete(certificates).where(eq(certificates.id, id)).returning()
    if (!c) throw new NotFoundException("Certificate not found")
    return { id }
  }
}
