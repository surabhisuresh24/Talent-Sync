import { useState, useEffect, useMemo } from "react";
import { api } from "../../lib/api";

export default function ContactEditor() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const PAGE_SIZE = 30;

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      const data = await api.cms.getContactSubmissions();
      // Optional: sort by newest first
      const sorted = (data || []).sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSubmissions(sorted);
    } catch (error) {
      console.error("Failed to load contact submissions:", error);
    }
    setLoading(false);
  };

  // Filter by name (case-insensitive)
  const filteredSubmissions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return submissions;
    return submissions.filter((sub) =>
      (sub.name || "").toLowerCase().includes(term)
    );
  }, [submissions, searchTerm]);

  // Pagination calculations
  const totalItems = filteredSubmissions.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentSafePage = Math.min(currentPage, totalPages);

  const pageStartIndex = (currentSafePage - 1) * PAGE_SIZE;
  const pageSubmissions = filteredSubmissions.slice(
    pageStartIndex,
    pageStartIndex + PAGE_SIZE
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // reset to first page when searching
  };

  const goToPrevPage = () => {
    setCurrentPage((p) => Math.max(1, p - 1));
  };

  const goToNextPage = () => {
    setCurrentPage((p) => Math.min(totalPages, p + 1));
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h2 className="text-3xl font-bold text-gray-900">
          Contact Submissions
        </h2>

        {/* Search by name */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Summary + pagination info */}
      <div className="flex items-center justify-between mb-3 text-sm text-gray-600 flex-wrap gap-2">
        <div>
          Showing{" "}
          <span className="font-semibold">
            {totalItems === 0
              ? 0
              : pageStartIndex + 1}{" "}
            -{" "}
            {Math.min(pageStartIndex + PAGE_SIZE, totalItems)}
          </span>{" "}
          of <span className="font-semibold">{totalItems}</span> submissions
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={goToPrevPage}
            disabled={currentSafePage === 1}
            className="px-3 py-1 border rounded-md text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100"
          >
            Prev
          </button>
          <span>
            Page{" "}
            <span className="font-semibold">{currentSafePage}</span> of{" "}
            <span className="font-semibold">{totalPages}</span>
          </span>
          <button
            onClick={goToNextPage}
            disabled={currentSafePage === totalPages}
            className="px-3 py-1 border rounded-md text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100"
          >
            Next
          </button>
        </div>
      </div>

      {/* Table */}
      {totalItems === 0 ? (
        <p className="text-gray-500">No contact submissions yet.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow-md border border-gray-100">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  #
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Name
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Email
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Phone
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Submitted Date
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Resume
                </th>
              </tr>
            </thead>
            <tbody>
              {pageSubmissions.map((sub, idx) => (
                <tr
                  key={sub.id}
                  className="border-b last:border-b-0 hover:bg-gray-50"
                >
                  {/* serial no based on overall index */}
                  <td className="px-4 py-3 text-gray-700">
                    {pageStartIndex + idx + 1}
                  </td>
                  <td className="px-4 py-3 text-gray-900">{sub.name}</td>
                  <td className="px-4 py-3 text-gray-700">{sub.email}</td>
                  <td className="px-4 py-3 text-gray-700">{sub.phone || "-"}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {sub.created_at
                      ? new Date(sub.created_at).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {sub.resume_url ? (
                      <a
                        href={sub.resume_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline"
                      >
                        Download
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
