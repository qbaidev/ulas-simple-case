import { Injectable } from "@nestjs/common"
@Injectable()
export class TodosService {
  async findAll() { return [] }
  async create(data: any) { return data }
  async update(id: string, data: any) { return { id, ...data } }
  async remove(id: string) { return { id } }
  async findOne(id: string) { return { id } }
}
