import { Controller, Get, Post, Delete, Body, Param, Query } from "@nestjs/common"
import { CertificatesService } from "./certificates.service"
@Controller({ path: "certificates", version: "1" })
export class CertificatesController {
  constructor(private readonly service: CertificatesService) {}
  @Get() findAll(@Query("lawyerId") lawyerId?: string) { return this.service.findAll(lawyerId) }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
