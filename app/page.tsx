"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Navbar from "./components/Navbar";
import { fetchBands, type Band } from "./lib/api";

export default function Home() {
  const [searchBandName, setSearchBandName] = useState("");
  const [eventDate, setEventDate] = useState("");

  const {
    data: bands = [],
    isLoading,
    isError,
    error,
  } = useQuery<Band[]>({
    queryKey: ["bands", searchBandName, eventDate],
    queryFn: () => fetchBands(searchBandName || undefined, eventDate || undefined),
  });

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Search and Filter Section */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">ស្វែងរកក្រុមតន្ត្រី</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Search Band Name Input */}
              <div className="relative">
                <label htmlFor="search-band" className="block text-sm font-medium text-gray-700 mb-2">
                  ស្វែងរកតាមឈ្មោះក្រុមតន្ត្រី
                </label>
                <div className="relative">
                  <input
                    id="search-band"
                    type="text"
                    placeholder="បញ្ចូលឈ្មោះក្រុមតន្ត្រី..."
                    value={searchBandName}
                    onChange={(e) => setSearchBandName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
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

              {/* Event Date Picker */}
              <div className="relative">
                <label htmlFor="event-date" className="block text-sm font-medium text-gray-700 mb-2">
                  ស្វែងរកតាមកាលបរិច្ឆេទព្រឹត្តិការណ៍
                </label>
                <div className="relative">
                  <input
                    id="event-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <svg
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Clear Filters Button */}
            {(searchBandName || eventDate) && (
              <div className="mt-4">
                <button
                  onClick={() => {
                    setSearchBandName("");
                    setEventDate("");
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  លុបការស្វែងរក
                </button>
              </div>
            )}

            {/* Results Count */}
            {!isLoading && !isError && (
              <div className="mt-4 text-sm text-gray-600">
                រកឃើញ {bands.length} ក្រុមតន្ត្រី
              </div>
            )}
          </div>
        </div>

        {/* Bands Grid */}
        <div>
          {isLoading && (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
              <p className="mt-6 text-gray-600 text-lg">Loading bands...</p>
            </div>
          )}

          {isError && (
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 mb-8 max-w-2xl mx-auto">
              <p className="text-red-800 font-semibold text-lg">
                Error: {error instanceof Error ? error.message : 'Failed to fetch bands'}
              </p>
              <p className="text-sm text-red-600 mt-2">
                Make sure your backend API is running and accessible.
              </p>
            </div>
          )}

          {!isLoading && !isError && bands.length === 0 && !searchBandName && !eventDate && (
            <div className="text-center py-20">
              <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
              </div>
              <p className="text-gray-600 text-lg">No bands found. Be the first to add a band!</p>
            </div>
          )}

          {!isLoading && !isError && bands.length === 0 && (searchBandName || eventDate) && (
            <div className="text-center py-20">
              <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="text-gray-600 text-lg">រកមិនឃើញក្រុមតន្ត្រីតាមលក្ខខណ្ឌដែលអ្នកស្វែងរក</p>
              <button
                onClick={() => {
                  setSearchBandName("");
                  setEventDate("");
                }}
                className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                លុបការស្វែងរក
              </button>
            </div>
          )}

          {!isLoading && !isError && bands.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {bands.map((band) => (
                <div
                  key={band.band_id}
                  className="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-200"
                >
                  {/* Placeholder Image */}
                  <div className="relative h-48 bg-gray-200 flex items-center justify-center">
                    <div className="flex items-center justify-center">
                      <svg className="w-24 h-24 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" />
                        <path d="M12 2L2 22h20L12 2z" fill="currentColor" opacity="0.3" />
                      </svg>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-4">
                    {/* Product Name */}
                    <h3 className="text-base font-bold text-gray-900 mb-1 line-clamp-1">
                      {band.band_name}
                    </h3>

                    {/* Category */}
                    <p className="text-sm text-gray-500 mb-3">
                      {band.genre || "Music Band"}
                    </p>

                    {/* Price */}
                    {band.price && (
                      <p className="text-base font-semibold text-orange-600 mb-4">
                        ${band.price}
                      </p>
                    )}

                    {/* Action Button */}
                    <Link
                      href={`/bands/${band.band_id}`}
                      className="block w-full px-3 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded hover:bg-gray-50 transition-colors text-center"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
