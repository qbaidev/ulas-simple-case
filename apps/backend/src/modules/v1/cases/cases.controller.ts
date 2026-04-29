import { Controller, Get, Post, Put, Delete, Body, Param, Query } from "@nestjs/common"
import { CasesService } from "./cases.service"
@Controller({ path: "cases", version: "1" })
export class CasesController {
  constructor(private readonly service: CasesService) {}
  @Get() findAll(@Query("status") status?: string, @Query("lawyerId") lawyerId?: string) { return this.service.findAll(status, lawyerId) }
  @Get("stats") getStats() { return this.service.getStats() }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Put(":id") update(@Param("id") id: string, @Body() body: any) { return this.service.update(id, body) }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
