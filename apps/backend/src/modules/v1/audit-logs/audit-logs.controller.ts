import { Controller, Get, Post, Body } from "@nestjs/common"
import { AuditLogsService } from "./audit-logs.service"
@Controller({ path: "audit-logs", version: "1" })
export class AuditLogsController {
  constructor(private readonly service: AuditLogsService) {}
  @Get() findAll() { return this.service.findAll() }
  @Post() create(@Body() body: any) { return this.service.create(body) }
}
