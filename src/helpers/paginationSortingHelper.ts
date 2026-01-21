export type IPaginationOptions = {
  page?: number | string;
  limit?: number | string;
  skip?: number | string;
  sortBy?: string;
  sortOrder?: "asc" | "desc" | string;
};

export type IPaginationOptionsResult = {
  page: number;
  limit: number;
  skip: number;
  sortBy: string;
  sortOrder: "asc" | "desc";
};

/**
 * Normalize pagination and sorting values from query params
 */
const paginationSortingHelper = (options: IPaginationOptions): IPaginationOptionsResult => {
  const page = options.page ? Number(options.page) : 1;
  const limit = options.limit ? Number(options.limit) : 10;
  const skip = options.skip? Number(options.skip): (page - 1) * limit;
  const sortBy = options.sortBy ?? "createdAt";
  const sortOrder = options.sortOrder === "asc" ? "asc" : "desc";
  return {
    page,
    limit,
    skip,
    sortBy,
    sortOrder,
  };
};

export default paginationSortingHelper;
