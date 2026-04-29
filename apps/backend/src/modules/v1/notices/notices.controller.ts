import { Controller, Get, Post, Put, Delete, Body, Param } from "@nestjs/common"
import { NoticesService } from "./notices.service"
@Controller({ path: "notices", version: "1" })
export class NoticesController {
  constructor(private readonly service: NoticesService) {}
  @Get() findAll() { return this.service.findAll() }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Put(":id/resolve") resolve(@Param("id") id: string) { return this.service.resolve(id) }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
