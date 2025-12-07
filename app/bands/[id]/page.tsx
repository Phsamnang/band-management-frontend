"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import BookingModal from "../../components/BookingModal";
import { fetchBandById, type Band } from "../../lib/api";

export default function BandDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const bandId = parseInt(params.id as string);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const {
    data: band,
    isLoading,
    isError,
    error,
  } = useQuery<Band>({
    queryKey: ["band", bandId],
    queryFn: () => fetchBandById(bandId),
    enabled: !isNaN(bandId),
  });

  // Get bookings from band data
  const bookings = band?.bookings || [];

  // Calculate booking statistics
  const bookingStats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter(
      (b) => b.status === "confirmed" || b.status === "confirm"
    ).length;
    const pending = bookings.filter((b) => b.status === "pending").length;
    const totalAmount = bookings.reduce(
      (sum, b) => sum + parseFloat(String(b.total_amount || 0)),
      0
    );
    const paidAmount = bookings
      .filter((b) => b.status === "confirmed" || b.status === "confirm")
      .reduce((sum, b) => sum + parseFloat(String(b.total_amount || 0)), 0);
    const pendingAmount = bookings
      .filter((b) => b.status === "pending")
      .reduce((sum, b) => sum + parseFloat(String(b.total_amount || 0)), 0);

    return {
      total,
      confirmed,
      pending,
      totalAmount,
      paidAmount,
      pendingAmount,
    };
  }, [bookings]);

  // Filter bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesSearch =
        searchQuery === "" ||
        booking.event_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(booking.total_amount).includes(searchQuery) ||
        booking.client_name?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "confirmed" &&
          (booking.status === "confirmed" || booking.status === "confirm")) ||
        (statusFilter === "pending" && booking.status === "pending") ||
        (statusFilter === "completed" && booking.status === "completed") ||
        (statusFilter === "cancelled" && booking.status === "cancelled");

      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchQuery, statusFilter]);

  if (isNaN(bandId)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-800">លេខសម្គាល់ក្រុមតន្ត្រីមិនត្រឹមត្រូវ</p>
            <Link
              href="/"
              className="mt-4 inline-block text-indigo-600 hover:text-indigo-800"
            >
              ← ត្រឡប់ទៅក្រុមតន្ត្រី
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/"
          className="inline-flex items-center text-indigo-600 hover:text-indigo-800 mb-6"
        >
          <svg
            className="w-5 h-5 mr-2"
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
          ត្រឡប់ទៅក្រុមតន្ត្រី
        </Link>

        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-600">កំពុងផ្ទុកព័ត៌មានលម្អិតក្រុមតន្ត្រី...</p>
          </div>
        )}

        {isError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-800">
              កំហុស៖ {error instanceof Error ? error.message : "មិនអាចទាញយកព័ត៌មានលម្អិតក្រុមតន្ត្រី"}
            </p>
            <Link
              href="/"
              className="mt-4 inline-block text-indigo-600 hover:text-indigo-800"
            >
              ← Back to Bands
            </Link>
          </div>
        )}

        {!isLoading && !isError && band && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Sidebar - Band Profile */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Profile Header */}
                <div className="relative h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2">
                    <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg">
                      <div className="w-full h-full bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center">
                        <svg
                          className="w-12 h-12 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Profile Content */}
                <div className="pt-16 pb-6 px-6">
                  <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
                    {band.band_name}
                  </h2>
                  {band.genre && (
                    <p className="text-sm text-gray-500 text-center mb-6">
                      {band.genre}
                    </p>
                  )}

                  {/* Contact Info */}
                  <div className="space-y-4 mb-6">
                    {band.contact_person && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">មនុស្សទំនាក់ទំនង</p>
                        <p className="text-sm font-medium text-gray-900">
                          {band.contact_person}
                        </p>
                      </div>
                    )}
                    {band.phone && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">ទូរស័ព្ទ</p>
                        <a
                          href={`tel:${band.phone}`}
                          className="text-sm font-medium text-gray-900 hover:text-indigo-600"
                        >
                          {band.phone}
                        </a>
                      </div>
                    )}
                    {band.website && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">គេហទំព័រ</p>
                        <a
                          href={band.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          {band.website}
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3 mb-6">
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="w-full px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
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
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                      បង្កើតការកក់ទុក
                    </button>
                  </div>

                  {/* Additional Info */}
                  <div className="border-t border-gray-200 pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">សមាជិក</span>
                      <span className="text-sm font-medium text-gray-900">
                        {band.number_of_members}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">ការវាយតម្លៃ</span>
                      <span className="text-sm font-medium text-gray-900">
                        ⭐ {band.rating}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">ស្ថានភាព</span>
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full ${
                          band.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {band.is_active ? "សកម្ម" : "អសកម្ម"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">លេខសម្គាល់ក្រុមតន្ត្រី</span>
                      <span className="text-sm font-medium text-gray-900">
                        #{band.band_id}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Section - Bookings */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                {/* Search and Filters */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="ស្វែងរកព្រឹត្តិការណ៍ ឬ ចំនួនទឹកប្រាក់"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                    <svg
                      className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="all">ស្ថានភាពទាំងអស់</option>
                    <option value="confirmed">បានបញ្ជាក់</option>
                    <option value="pending">កំពុងរង់ចាំ</option>
                    <option value="completed">បានបញ្ចប់</option>
                    <option value="cancelled">បានលុបចោល</option>
                  </select>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100">
                    <p className="text-sm text-indigo-600 font-medium mb-1">
                      ការកក់ទុកសរុប
                    </p>
                    <p className="text-2xl font-bold text-indigo-900">
                      {bookingStats.total}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                    <p className="text-sm text-green-600 font-medium mb-1">
                      ការកក់ទុកដែលបានបញ្ជាក់
                    </p>
                    <p className="text-2xl font-bold text-green-900">
                      ${bookingStats.paidAmount.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                    <p className="text-sm text-orange-600 font-medium mb-1">
                      ការកក់ទុកដែលកំពុងរង់ចាំ
                    </p>
                    <p className="text-2xl font-bold text-orange-900">
                      ${bookingStats.pendingAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Bookings Table */}
                {filteredBookings.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="mt-2 text-sm text-gray-500">
                      {searchQuery || statusFilter !== "all"
                        ? "មិនមានការកក់ទុកដែលត្រូវនឹងតម្រងរបស់អ្នក"
                        : "មិនមានការកក់ទុកសម្រាប់ក្រុមតន្ត្រីនេះ"}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            ការកក់ទុក
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            ស្ថានភាព
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            ចំនួនទឹកប្រាក់
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredBookings.map((booking) => (
                          <tr key={booking.booking_id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-indigo-100 rounded flex items-center justify-center shrink-0">
                                  <svg
                                    className="w-4 h-4 text-indigo-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                    />
                                  </svg>
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {booking.event_type}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {new Date(booking.event_date).toLocaleDateString("km-KH", {
                                      weekday: "short",
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </div>
                                  {booking.client_name && (
                                    <div className="text-xs text-gray-500 mt-1">
                                      អតិថិជន៖ {booking.client_name}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full ${
                                  booking.status === "confirmed" ||
                                  booking.status === "confirm"
                                    ? "bg-green-100 text-green-800"
                                    : booking.status === "completed"
                                    ? "bg-blue-100 text-blue-800"
                                    : booking.status === "cancelled"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-orange-100 text-orange-800"
                                }`}
                              >
                                {booking.status === "confirmed" ||
                                booking.status === "confirm" ? (
                                  <>
                                    <svg
                                      className="w-3 h-3"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                    បានបញ្ជាក់
                                  </>
                                ) : booking.status === "pending" ? (
                                  <>
                                    <svg
                                      className="w-3 h-3"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                      />
                                    </svg>
                                    កំពុងរង់ចាំ
                                  </>
                                ) : booking.status === "completed" ? (
                                  <>
                                    <svg
                                      className="w-3 h-3"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                    បានបញ្ចប់
                                  </>
                                ) : booking.status === "cancelled" ? (
                                  <>
                                    <svg
                                      className="w-3 h-3"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                    បានលុបចោល
                                  </>
                                ) : (
                                  booking.status.charAt(0).toUpperCase() +
                                  booking.status.slice(1)
                                )}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                ${parseFloat(String(booking.total_amount || 0)).toFixed(2)}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Booking Modal */}
      {band && (
        <BookingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          bandId={band.band_id}
          bandName={band.band_name}
        />
      )}
    </div>
  );
}

