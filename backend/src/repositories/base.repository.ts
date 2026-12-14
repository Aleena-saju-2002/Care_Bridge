import { Model, QueryFilter, SortOrder, Types, UpdateQuery } from 'mongoose';
import IBaseRepository, { PaginatedResult } from '../interfaces/repositories/base.repository.interface';

export interface PageOptions {
  page: number;
  limit: number;
  sort?: Record<string, SortOrder>;
  select?: string; // fields to leave out or keep, e.g. '-password'
}

/**
 * Generic repository: the database code every collection needs, written ONCE.
 * - abstract: it cannot be created with `new`, only extended
 *   (UserRepository, AdminRepository, HospitalRepository, MedicalRequestRepository).
 * - generic <T>: the same code works for users, hospitals and medical requests,
 *   and every method returns the right type (no `unknown`, no casts in the child classes).
 * - the child passes its Mongoose model to the constructor; children only add the
 *   queries that are special for their collection.
 */
export default abstract class BaseRepository<T> implements IBaseRepository<T> {
  protected constructor(protected readonly _model: Model<T>) {}

  // A wrong id ("abc") would make Mongoose throw a CastError, so it is answered as "not found"
  protected isValidId(id: string): boolean {
    return Types.ObjectId.isValid(id);
  }

  async create(data: Partial<T>): Promise<T> {
    const document = await this._model.create(data);
    return document.toObject() as T;
  }

  async findById(id: string): Promise<T | null> {
    if (!this.isValidId(id)) return null;
    return this._model.findById(id).lean<T>().exec();
  }

  async findAll(): Promise<T[]> {
    return this._model.find().sort({ createdAt: -1 }).lean<T[]>().exec();
  }

  async updateById(id: string, changes: UpdateQuery<T>): Promise<T | null> {
    if (!this.isValidId(id)) return null;
    return this._model
      .findByIdAndUpdate(id, changes, { returnDocument: 'after', runValidators: true })
      .lean<T>()
      .exec();
  }

  async deleteById(id: string): Promise<boolean> {
    if (!this.isValidId(id)) return false;
    const deleted = await this._model.findByIdAndDelete(id).exec();
    return deleted !== null;
  }

  async count(filter: QueryFilter<T> = {}): Promise<number> {
    return this._model.countDocuments(filter).exec();
  }

  // ----- helpers for the child repositories -----

  protected findOne(filter: QueryFilter<T>): Promise<T | null> {
    return this._model.findOne(filter).lean<T>().exec();
  }

  protected findMany(filter: QueryFilter<T>, sort: Record<string, SortOrder> = { createdAt: -1 }): Promise<T[]> {
    return this._model.find(filter).sort(sort).lean<T[]>().exec();
  }

  // One page of results + the numbers the frontend needs for "Page 2 of 5"
  protected async paginate(
    filter: QueryFilter<T>,
    { page, limit, sort = { createdAt: -1 }, select }: PageOptions,
  ): Promise<PaginatedResult<T>> {
    const query = this._model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
    if (select) query.select(select);
    const [data, total] = await Promise.all([query.lean<T[]>().exec(), this._model.countDocuments(filter).exec()]);
    return { data, pagination: { total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1) } };
  }
}