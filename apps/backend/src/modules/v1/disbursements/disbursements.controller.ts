import { Controller, Get, Post, Put, Delete, Body, Param } from "@nestjs/common"
import { DisbursementsService } from "./disbursements.service"
@Controller({ path: "disbursements", version: "1" })
export class DisbursementsController {
  constructor(private readonly service: DisbursementsService) {}
  @Get() findAll() { return this.service.findAll() }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Put(":id/approve") approve(@Param("id") id: string, @Body() body: any) { return this.service.approve(id, body.approvedBy ?? "admin") }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
