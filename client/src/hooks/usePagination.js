
import { useCallback, useMemo, useState } from "react";

const usePagination = (totalItems = 0, itemsPerPage = 10) => {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / itemsPerPage)
  );

  const goToPage = useCallback(
    (page) => {
      const nextPage = Math.min(
        Math.max(1, Number(page) || 1),
        totalPages
      );

      setCurrentPage(nextPage);
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    setCurrentPage((previous) =>
      Math.min(previous + 1, totalPages)
    );
  }, [totalPages]);

  const previousPage = useCallback(() => {
    setCurrentPage((previous) =>
      Math.max(previous - 1, 1)
    );
  }, []);

  const resetPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(
    startIndex + itemsPerPage,
    totalItems
  );

  const pagination = useMemo(
    () => ({
      currentPage,
      totalPages,
      totalItems,
      itemsPerPage,
      startIndex,
      endIndex,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    }),
    [
      currentPage,
      totalPages,
      totalItems,
      itemsPerPage,
      startIndex,
      endIndex,
    ]
  );

  return {
    ...pagination,
    goToPage,
    nextPage,
    previousPage,
    resetPage,
  };
};

export default usePagination;
