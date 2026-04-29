import { Controller, Get, Post, Put, Delete, Body, Param, Query } from "@nestjs/common"
import { LawyersService } from "./lawyers.service"

@Controller({ path: "lawyers", version: "1" })
export class LawyersController {
  constructor(private readonly service: LawyersService) {}

  @Get() findAll(@Query("search") search?: string) { return this.service.findAll(search) }
  @Get("stats") getStats() { return this.service.getStats() }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Put(":id") update(@Param("id") id: string, @Body() body: any) { return this.service.update(id, body) }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
