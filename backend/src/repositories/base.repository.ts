import { Model } from "mongoose";

// abstract: it cannot be created with "new", only extended (UserRepository, AdminRepository)
abstract class BaseRepository<T> {
  protected _model: Model<unknown>;

  constructor(model: Model<unknown>) {
    this._model = model;
  }

  async findById(id: string): Promise<T | null> {
    return this._model.findById(id).lean<T>();
  }

  async findAll(): Promise<T[]> {
    return this._model.find().lean<T[]>();
  }

  async deleteById(id: string): Promise<void> {
    await this._model.findByIdAndDelete(id);
  }
}

export default BaseRepository;