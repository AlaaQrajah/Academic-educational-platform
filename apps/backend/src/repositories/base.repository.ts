import type { Document, FilterQuery, PaginateModel, PopulateOptions, UpdateQuery } from "mongoose";
import type { PaginationMeta, PaginationQuery } from "@repo/shared";

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildSearchFilter(
  search: string | undefined,
  fields: string[]
): Record<string, unknown> {
  const trimmed = search?.trim();
  if (!trimmed || fields.length === 0) return {};
  const regex = new RegExp(escapeRegex(trimmed), "i");
  return {
    $or: fields.map((field) => ({ [field]: regex })),
  };
}

export class BaseRepository<T extends Document> {
  constructor(protected readonly model: PaginateModel<T>) {}

  async findPaginated(
    filter: FilterQuery<T>,
    query: PaginationQuery,
    populate?: PopulateOptions | PopulateOptions[] | string
  ): Promise<{ docs: unknown[]; meta: PaginationMeta }> {
    const sortDir = query.sortOrder === "asc" ? 1 : -1;
    const sortField = query.sortBy || "createdAt";

    const result = await this.model.paginate(filter, {
      page: query.page,
      limit: query.limit,
      sort: { [sortField]: sortDir },
      populate,
      lean: false,
    });

    const docs = result.docs.map((d) => d.toJSON());
    const meta: PaginationMeta = {
      page: result.page ?? query.page,
      limit: result.limit ?? query.limit,
      total: result.totalDocs ?? 0,
      totalPages: result.totalPages ?? 1,
      hasNextPage: Boolean(result.hasNextPage),
      hasPrevPage: Boolean(result.hasPrevPage),
    };

    return { docs, meta };
  }

  async findById(
    id: string,
    populate?: PopulateOptions | PopulateOptions[] | string
  ): Promise<T | null> {
    let q = this.model.findById(id);
    if (populate) {
      q = q.populate(populate as PopulateOptions);
    }
    return q.exec();
  }

  async create(data: Partial<T>): Promise<T> {
    return this.model.create(data);
  }

  async updateById(id: string, data: UpdateQuery<T>): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async deleteById(id: string): Promise<T | null> {
    return this.model.findByIdAndDelete(id).exec();
  }

  async deleteManyByIds(ids: string[]): Promise<number> {
    const res = await this.model.deleteMany({ _id: { $in: ids } }).exec();
    return res.deletedCount ?? 0;
  }
}
