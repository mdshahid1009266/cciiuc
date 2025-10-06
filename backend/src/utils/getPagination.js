// Utility function for pagination
export const getPagination = (page, limit) => {
  const pageNumber = Number(page) > 0 ? Number(page) : 1;
  const pageSize = Number(limit) > 0 ? Number(limit) : 10;
  const skip = (pageNumber - 1) * pageSize;
  return { skip, pageSize, pageNumber };
};
