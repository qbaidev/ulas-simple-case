import { Controller, Get, Post, Put, Delete, Body, Param } from "@nestjs/common"
import { TodosService } from "./todos.service"
@Controller({ path: "todos", version: "1" })
export class TodosController {
  constructor(private readonly service: TodosService) {}
  @Get() findAll() { return this.service.findAll() }
  @Get(":id") findOne(@Param("id") id: string) { return this.service.findOne(id) }
  @Post() create(@Body() body: any) { return this.service.create(body) }
  @Put(":id") update(@Param("id") id: string, @Body() body: any) { return this.service.update(id, body) }
  @Delete(":id") remove(@Param("id") id: string) { return this.service.remove(id) }
}
