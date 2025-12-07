"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createBooking, fetchBandBookings, type CreateBookingRequest, type Booking } from "../lib/api";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  bandId: number;
  bandName?: string;
}

export default function BookingModal({ isOpen, onClose, bandId, bandName }: BookingModalProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"create" | "view">("create");

  const [formData, setFormData] = useState<CreateBookingRequest>({
    band_id: bandId,
    client_id: 0,
    event_type: "",
    event_date: "",
    address: "",
    phone_number: "",
    status: "pending",
    deposit_amount: 0,
    special_requests: "",
    notes: "",
  });

  const [clientName, setClientName] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch bookings for this band
  const { data: bookings = [], isLoading: isLoadingBookings } = useQuery<Booking[]>({
    queryKey: ["bandBookings", bandId],
    queryFn: () => fetchBandBookings(bandId),
    enabled: isOpen && activeTab === "view",
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        band_id: bandId,
        client_id: 0,
        event_type: "",
        event_date: "",
        address: "",
        phone_number: "",
        status: "pending",
        deposit_amount: 0,
        special_requests: "",
        notes: "",
      });
      setClientName("");
      setErrors({});
    }
  }, [isOpen, bandId]);

  const mutation = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      // Invalidate and refetch band data to show new booking
      queryClient.invalidateQueries({ queryKey: ["band", bandId] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["bandBookings", bandId] });
      
      // Switch to view tab to see the new booking
      setActiveTab("view");
    },
    onError: (error: Error) => {
      setErrors({ submit: error.message });
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "band_id" || name === "client_id"
          ? parseInt(value) || 0
          : name === "deposit_amount"
          ? parseFloat(value) || 0
          : value,
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.band_id || formData.band_id === 0) {
      newErrors.band_id = "Band ID is required";
    }
    if (!clientName.trim()) {
      newErrors.client_id = "Client name is required";
    }
    if (!formData.event_type.trim()) {
      newErrors.event_type = "Event type is required";
    }
    if (!formData.event_date) {
      newErrors.event_date = "Event date is required";
    }
    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }
    if (!formData.phone_number.trim()) {
      newErrors.phone_number = "Phone number is required";
    }
    if (formData.deposit_amount < 0) {
      newErrors.deposit_amount = "Deposit amount cannot be negative";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    mutation.mutate({
      ...formData,
      client_name: clientName,
      client_id: undefined,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="relative bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 z-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-white">Bookings</h2>
                <p className="text-indigo-100 text-sm mt-1">
                  {bandName || "Band"} - Manage bookings
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab("create")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "create"
                    ? "bg-white text-indigo-600"
                    : "bg-white/20 text-white hover:bg-white/30"
                }`}
              >
                Create Booking
              </button>
              <button
                onClick={() => setActiveTab("view")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "view"
                    ? "bg-white text-indigo-600"
                    : "bg-white/20 text-white hover:bg-white/30"
                }`}
              >
                View Bookings ({bookings.length})
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === "create" ? (
              <form onSubmit={handleSubmit}>
                {errors.submit && (
                  <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-800 text-sm">{errors.submit}</p>
                  </div>
                )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Band Name */}
              <div>
                <label
                  htmlFor="band_name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Band Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="band_name"
                  name="band_name"
                  value={bandName || ""}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                />
                <input
                  type="hidden"
                  name="band_id"
                  value={formData.band_id}
                />
              </div>

              {/* Client Name */}
              <div>
                <label
                  htmlFor="client_name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Client Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="client_name"
                  name="client_name"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    // Clear error when typing
                    if (errors.client_id) {
                      setErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.client_id;
                        return newErrors;
                      });
                    }
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                    errors.client_id ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Enter client name"
                />
                <input
                  type="hidden"
                  name="client_id"
                  value={formData.client_id}
                />
                {errors.client_id && (
                  <p className="mt-1 text-sm text-red-600">{errors.client_id}</p>
                )}
              </div>

              {/* Event Type */}
              <div>
                <label
                  htmlFor="event_type"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Event Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="event_type"
                  name="event_type"
                  value={formData.event_type ?? ""}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                    errors.event_type ? "border-red-500" : "border-gray-300"
                  }`}
                >
                  <option value="">Select event type</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Corporate">Corporate</option>
                  <option value="Concert">Concert</option>
                  <option value="Festival">Festival</option>
                  <option value="Private Party">Private Party</option>
                  <option value="Modern">Modern</option>
                  <option value="Other">Other</option>
                </select>
                {errors.event_type && (
                  <p className="mt-1 text-sm text-red-600">{errors.event_type}</p>
                )}
              </div>

              {/* Event Date */}
              <div>
                <label
                  htmlFor="event_date"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Event Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="event_date"
                  name="event_date"
                  value={formData.event_date ?? ""}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                    errors.event_date ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.event_date && (
                  <p className="mt-1 text-sm text-red-600">{errors.event_date}</p>
                )}
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address ?? ""}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                    errors.address ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Enter event address"
                />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="phone_number"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  id="phone_number"
                  name="phone_number"
                  value={formData.phone_number ?? ""}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                    errors.phone_number ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Enter phone number"
                />
                {errors.phone_number && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone_number}</p>
                )}
              </div>

              {/* Deposit Amount */}
              <div>
                <label
                  htmlFor="deposit_amount"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Deposit Amount ($) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="deposit_amount"
                  name="deposit_amount"
                  value={formData.deposit_amount === 0 ? "" : formData.deposit_amount}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                    errors.deposit_amount ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="0.00"
                />
                {errors.deposit_amount && (
                  <p className="mt-1 text-sm text-red-600">{errors.deposit_amount}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label
                  htmlFor="status"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status ?? "pending"}
                  onChange={handleChange}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                >
                  <option value="pending">Pending</option>
                  <option value="confirm">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Status will be set to "Pending" by default
                </p>
              </div>
            </div>

            {/* Special Requests */}
            <div className="mt-4">
              <label
                htmlFor="special_requests"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Special Requests
              </label>
              <textarea
                id="special_requests"
                name="special_requests"
                value={formData.special_requests ?? ""}
                onChange={handleChange}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Any special requests or requirements..."
              />
            </div>

            {/* Notes */}
            <div className="mt-4">
              <label
                htmlFor="notes"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes ?? ""}
                onChange={handleChange}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Additional notes or information..."
              />
            </div>

                {/* Submit Button */}
                <div className="mt-6 flex items-center justify-end gap-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {mutation.isPending ? "Creating..." : "Create Booking"}
                  </button>
                </div>
              </form>
            ) : (
              /* View Bookings */
              <div>
                {isLoadingBookings ? (
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p className="mt-4 text-gray-600">Loading bookings...</p>
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <svg
                      className="w-16 h-16 text-gray-400 mx-auto mb-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                    <p className="text-gray-600">No bookings found for this band.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Event Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Event Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Client
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Deposit
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {bookings.map((booking: Booking) => (
                          <tr key={booking.booking_id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(booking.event_date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {booking.event_type}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              <div>
                                <div className="font-medium">{booking.client_name || `Client #${booking.client_id}`}</div>
                                {booking.client_phone && (
                                  <div className="text-gray-500 text-xs">{booking.client_phone}</div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  booking.status === "confirmed" || booking.status === "confirm"
                                    ? "bg-green-100 text-green-800"
                                    : booking.status === "pending"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : booking.status === "cancelled"
                                    ? "bg-red-100 text-red-800"
                                    : booking.status === "completed"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ${typeof booking.deposit_amount === "string" ? parseFloat(booking.deposit_amount).toFixed(2) : booking.deposit_amount.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ${typeof booking.total_amount === "string" ? parseFloat(booking.total_amount).toFixed(2) : booking.total_amount.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

