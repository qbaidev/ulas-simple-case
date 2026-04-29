import { Controller, Get, Post, Put, Delete, Body, Param, Query } from "@nestjs/common"
import { ServiceLogsService } from "./service-logs.service"
@Controller({ path: "service-logs", version: "1" })
export class ServiceLogsController {
  constructor(private readonly service: ServiceLogsService) {}
  @Get() findAll(@Query("lawyerId") lawyerId?: string, @Query("caseId") caseId?: string) { return this.service.findAll(lawyerId, caseId) }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Put(":id/approve") approve(@Param("id") id: string, @Body() body: any) { return this.service.approve(id, body.reviewedBy ?? "admin") }
  @Put(":id/reject") reject(@Param("id") id: string, @Body() body: any) { return this.service.reject(id, body.remarks ?? "", body.reviewedBy ?? "admin") }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
