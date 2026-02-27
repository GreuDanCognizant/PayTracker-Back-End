/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Feedback } from 'src/entities/entities/Feedback';
import { Repository } from 'typeorm';

@Injectable()
export class FeedbackService {
  constructor(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    @InjectRepository(Feedback)
    private readonly repo: Repository<Feedback>,
  ) {}

  async create(data: Partial<Feedback>): Promise<Feedback> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async getAll(): Promise<Feedback[]> {
    return this.repo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async deleteById(id: number): Promise<{ deleted: boolean }> {
    const result = await this.repo.delete(id);
    return { deleted: result.affected === 1 };
  }
}
