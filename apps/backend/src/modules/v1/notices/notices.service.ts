import { Injectable, NotFoundException } from "@nestjs/common"
import { eq, desc } from "drizzle-orm"
import { db } from "@/common/database/database.client"
import { noticesOfDeficiency } from "@repo/db/schema"

@Injectable()
export class NoticesService {
  async findAll() { return db.select().from(noticesOfDeficiency).orderBy(desc(noticesOfDeficiency.createdAt)) }
  async findOne(id: string) {
    const [n] = await db.select().from(noticesOfDeficiency).where(eq(noticesOfDeficiency.id, id))
    if (!n) throw new NotFoundException("Notice not found")
    return n
  }
  async create(data: any) {
    const gracePeriodEnd = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) // 60 days
    const [n] = await db.insert(noticesOfDeficiency).values({ ...data, gracePeriodEnd, status: "issued" }).returning()
    return n
  }
  async resolve(id: string) {
    const [n] = await db.update(noticesOfDeficiency).set({ status: "resolved", resolvedAt: new Date() }).where(eq(noticesOfDeficiency.id, id)).returning()
    return n
  }
  async remove(id: string) {
    const [n] = await db.delete(noticesOfDeficiency).where(eq(noticesOfDeficiency.id, id)).returning()
    if (!n) throw new NotFoundException("Notice not found")
    return { id }
  }
}
