import { Controller, Get, Post, Put, Delete, Body, Param, Query } from "@nestjs/common"
import { ContributionsService } from "./contributions.service"
@Controller({ path: "contributions", version: "1" })
export class ContributionsController {
  constructor(private readonly service: ContributionsService) {}
  @Get() findAll(@Query("lawyerId") lawyerId?: string) { return this.service.findAll(lawyerId) }
  @Get("fund-balance") getFundBalance() { return this.service.getFundBalance() }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Put(":id/acknowledge") acknowledge(@Param("id") id: string) { return this.service.acknowledge(id) }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
