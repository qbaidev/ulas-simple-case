import { Controller, Get, Post, Put, Delete, Body, Param, Query } from "@nestjs/common"
import { BeneficiariesService } from "./beneficiaries.service"

@Controller({ path: "beneficiaries", version: "1" })
export class BeneficiariesController {
  constructor(private readonly service: BeneficiariesService) {}
  @Get() findAll(@Query("status") status?: string) { return this.service.findAll(status) }
  @Get("stats") getStats() { return this.service.getStats() }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Put(":id") update(@Param("id") id: string, @Body() body: any) { return this.service.update(id, body) }
  @Put(":id/approve") approve(@Param("id") id: string, @Body() body: any) { return this.service.approve(id, body.reviewedBy ?? "admin") }
  @Put(":id/reject") reject(@Param("id") id: string, @Body() body: any) { return this.service.reject(id, body.remarks ?? "", body.reviewedBy ?? "admin") }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
