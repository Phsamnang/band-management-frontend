"use client";

import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { keepPreviousData } from "@tanstack/react-query";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  CellContext,
} from "@tanstack/react-table";
import Sidebar from "../components/Sidebar";
import UpdateBookingModal from "../components/UpdateBookingModal";
import { useReactPrint } from "../hooks/useReactPrint";
import { fetchMyBookings, Booking, PaginationInfo, BookingStats } from "../lib/api";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState(""); // Default band_id, can be made dynamic
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push('/');
    }
  }, [status, router]);

  // Use React Query to fetch bookings with previous data kept
  const {
    data: bookingsData,
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: ["myBookings", currentPage, pageSize],
    queryFn: async () => {
      const token = (session as any)?.accessToken;
      if (!token) {
        throw new Error("ត្រូវការការផ្ទៀងផ្ទាត់");
      }
      return await fetchMyBookings(currentPage, pageSize, token);
    },
    enabled: status === "authenticated" && !!session,
    placeholderData: keepPreviousData,
  });

  // Extract bookings, pagination, and stats from query data
  const bookings = bookingsData?.bookings || [];
  const pagination = bookingsData?.pagination || {
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  };
  const stats: BookingStats = bookingsData?.stats || {
    total_booking: 0,
    total_confirm: 0,
    total_pending: 0,
    total_completed: 0,
  };
  const error = queryError ? (queryError as Error).message : null;

  // Format date helper
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch {
      return dateString;
    }
  };

  // Format currency helper
  const formatCurrency = (amount: string | number | null | undefined) => {
    if (amount === null || amount === undefined) return "-";
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `$${num.toFixed(2)}`;
  };

  // Use print hook
  const { printInvoice } = useReactPrint();

  // Print booking handler
  const handlePrint = (booking: Booking, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click event
    printInvoice(booking);
  };

  // Define columns - MUST be before any early returns
  const columns = useMemo<ColumnDef<Booking>[]>(
    () => [
      {
        accessorKey: "booking_id",
        header: "លេខសម្គាល់",
        cell: (info: CellContext<Booking, unknown>) => info.getValue(),
      },
      {
        accessorKey: "client",
        header: "អតិថិជន",
        cell: (info: CellContext<Booking, unknown>) => {
          const client = info.getValue() as Booking["client"];
          return client?.name || "-";
        },
      },
      {
        accessorKey: "client",
        id: "client_phone",
        header: "ទូរស័ព្ទអតិថិជន",
        cell: (info: CellContext<Booking, unknown>) => {
          const client = info.getValue() as Booking["client"];
          return client?.phone || "-";
        },
      },
      {
        accessorKey: "band",
        header: "ក្រុមតន្ត្រី",
        cell: (info: CellContext<Booking, unknown>) => {
          const band = info.getValue() as Booking["band"];
          return band?.band_name || "-";
        },
      },
      {
        accessorKey: "event_type",
        header: "ប្រភេទព្រឹត្តិការណ៍",
        cell: (info: CellContext<Booking, unknown>) => info.getValue(),
      },
      {
        accessorKey: "event_date",
        header: "កាលបរិច្ឆេទ",
        cell: (info: CellContext<Booking, unknown>) => formatDate(info.getValue() as string),
      },
      {
        accessorKey: "address",
        id: "address",
        header: "អាសយដ្ឋាន",
        cell: (info: CellContext<Booking, unknown>) => {
          const booking = info.row.original;
          const address = booking.address || booking.client_address || booking.client?.address || "-";
          return (
            <div className="max-w-xs truncate" title={address}>
              {address}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "ស្ថានភាព",
        cell: (info: CellContext<Booking, unknown>) => {
          const status = info.getValue() as string;
          const statusColors: Record<string, string> = {
            completed: "bg-green-100 text-green-800",
            confirmed: "bg-blue-100 text-blue-800",
            pending: "bg-yellow-100 text-yellow-800",
            cancelled: "bg-red-100 text-red-800",
          };
          const statusLabels: Record<string, string> = {
            completed: "បានបញ្ចប់",
            confirmed: "បានបញ្ជាក់",
            pending: "កំពុងរង់ចាំ",
            cancelled: "បានលុបចោល",
          };
          return (
            <span
              className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                statusColors[status] || "bg-gray-100 text-gray-800"
              }`}
            >
              {statusLabels[status] || status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          );
        },
      },
      {
        accessorKey: "total_amount",
        header: "ចំនួនទឹកប្រាក់សរុប",
        cell: (info: CellContext<Booking, unknown>) => formatCurrency(info.getValue() as string | number),
      },
      {
        accessorKey: "deposit_amount",
        header: "ប្រាក់កក់",
        cell: (info: CellContext<Booking, unknown>) => formatCurrency(info.getValue() as string | number),
      },
      {
        accessorKey: "balance_due",
        header: "នៅខ្វះ",
        cell: (info: CellContext<Booking, unknown>) => formatCurrency(info.getValue() as string | number | null),
      },
      {
        id: "actions",
        header: "សកម្មភាព",
        cell: (info: CellContext<Booking, unknown>) => {
          const booking = info.row.original;
          return (
            <button
              onClick={(e) => handlePrint(booking, e)}
              className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="បោះពុម្ព"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                />
              </svg>
            </button>
          );
        },
      },
    ],
    []
  );

  // useReactTable hook - MUST be before any early returns
  const table = useReactTable({
    data: bookings,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      globalFilter,
    },
    manualPagination: true,
    pageCount: pagination.totalPages,
  });

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  // Early returns AFTER all hooks
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar />
        <main className="flex-1 lg:ml-0 overflow-x-hidden pt-16 lg:pt-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600">កំពុងផ្ទុក...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  const user = session?.user;
  const userName = user?.name || user?.username || "Evano";

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden">
        <div className="p-3 sm:p-4 lg:p-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-800">
                សួស្តី {userName} 👋
              </h1>
            </div>
            <div className="w-full sm:w-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder="ស្វែងរក"
                  className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Total Bookings Card */}
            <div className="bg-white rounded-lg shadow-sm p-3 border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
              <h3 className="text-sm text-gray-600 mb-1.5">ការកក់សរុប</h3>
              <p className="text-xl font-semibold text-gray-800 mb-1.5">
                {loading ? "..." : stats.total_booking.toLocaleString()}
              </p>
              <div className="flex items-center text-sm">
                <span className="text-gray-500">ការកក់ទាំងអស់</span>
              </div>
            </div>

            {/* Total Confirmed Card */}
            <div className="bg-white rounded-lg shadow-sm p-3 border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-sm text-gray-600 mb-1.5">បញ្ជាក់សរុប</h3>
              <p className="text-xl font-semibold text-gray-800 mb-1.5">
                {loading ? "..." : stats.total_confirm.toLocaleString()}
              </p>
              <div className="flex items-center text-sm">
                <span className="text-blue-600 font-medium">
                  {loading ? "" : `${Math.round((stats.total_confirm / (stats.total_booking || 1)) * 100)}%`} នៃសរុប
                </span>
              </div>
            </div>

            {/* Total Pending Card */}
            <div className="bg-white rounded-lg shadow-sm p-3 border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-sm text-gray-600 mb-1.5">កំពុងរង់ចាំសរុប</h3>
              <p className="text-xl font-semibold text-gray-800 mb-1.5">
                {loading ? "..." : stats.total_pending.toLocaleString()}
              </p>
              <div className="flex items-center text-sm">
                <span className="text-yellow-600 font-medium">
                  {loading ? "" : `${Math.round((stats.total_pending / (stats.total_booking || 1)) * 100)}%`} នៃសរុប
                </span>
              </div>
            </div>

            {/* Total Completed Card */}
            <div className="bg-white rounded-lg shadow-sm p-3 border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-sm text-gray-600 mb-1.5">បានបញ្ចប់សរុប</h3>
              <p className="text-xl font-semibold text-gray-800 mb-1.5">
                {loading ? "..." : stats.total_completed.toLocaleString()}
              </p>
              <div className="flex items-center text-sm">
                <span className="text-purple-600 font-medium">
                  {loading ? "" : `${Math.round((stats.total_completed / (stats.total_booking || 1)) * 100)}%`} នៃសរុប
                </span>
              </div>
            </div>
          </div>

          {/* All Bookings Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">ការកក់របស់ខ្ញុំ</h2>
                  <p className="text-sm text-green-600 mt-1">ការកក់ទាំងអស់</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="ស្វែងរកការកក់..."
                      value={globalFilter ?? ""}
                      onChange={(e) => setGlobalFilter(e.target.value)}
                      className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                    <svg
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <p className="mt-4 text-gray-600">កំពុងផ្ទុកការកក់...</p>
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="p-8 text-center">
                <p className="text-red-600">{error}</p>
              </div>
            )}

            {/* Table */}
            {!loading && !error && (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      {table.getHeaderGroups().map((headerGroup: any) => (
                        <tr key={headerGroup.id}>
                          {headerGroup.headers.map((header: any) => (
                            <th
                              key={header.id}
                              className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              {header.isPlaceholder ? null : (
                                <div
                                  className={
                                    header.column.getCanSort()
                                      ? "cursor-pointer select-none flex items-center gap-2"
                                      : ""
                                  }
                                  onClick={header.column.getToggleSortingHandler()}
                                >
                                  {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                                  {{
                                    asc: " ↑",
                                    desc: " ↓",
                                  }[header.column.getIsSorted() as string] ?? null}
                                </div>
                              )}
                            </th>
                          ))}
                        </tr>
                      ))}
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {table.getRowModel().rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={columns.length}
                            className="px-4 py-8 text-center text-gray-500"
                          >
                            រកមិនឃើញការកក់
                          </td>
                        </tr>
                      ) : (
                        table.getRowModel().rows.map((row: any) => {
                          const booking = row.original as Booking;
                          return (
                            <tr
                              key={row.id}
                              className="hover:bg-gray-50 cursor-pointer transition-colors"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setIsUpdateModalOpen(true);
                              }}
                            >
                              {row.getVisibleCells().map((cell: any) => (
                                <td
                                  key={cell.id}
                                  className="px-4 py-3 whitespace-nowrap text-sm text-gray-900"
                                >
                                  {flexRender(
                                    cell.column.columnDef.cell,
                                    cell.getContext()
                                  )}
                                </td>
                              ))}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="px-4 py-3 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="text-sm text-gray-600">
                    បង្ហាញទំព័រ {pagination.currentPage} នៃ {pagination.totalPages} (
                    {pagination.totalCount} ការកក់សរុប)
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        handlePageChange(Math.max(1, pagination.currentPage - 1))
                      }
                      disabled={!pagination.hasPreviousPage || loading}
                      className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 19l-7-7 7-7"
                        />
                      </svg>
                    </button>
                    <span className="px-2 text-gray-500">
                      ទំព័រ {pagination.currentPage} នៃ {pagination.totalPages}
                    </span>
                    <button
                      onClick={() =>
                        handlePageChange(
                          Math.min(
                            pagination.totalPages,
                            pagination.currentPage + 1
                          )
                        )
                      }
                      disabled={!pagination.hasNextPage || loading}
                      className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Update Booking Modal */}
      <UpdateBookingModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedBooking(null);
        }}
        booking={selectedBooking}
      />
    </div>
  );
}

