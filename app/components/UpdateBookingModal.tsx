"use client";

import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { updateBooking, type Booking, type UpdateBookingRequest } from "../lib/api";

interface UpdateBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  onUpdateSuccess?: () => void;
}

export default function UpdateBookingModal({
  isOpen,
  onClose,
  booking,
  onUpdateSuccess,
}: UpdateBookingModalProps) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<UpdateBookingRequest>({
    booking_id: 0,
    status: "pending",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form data when booking changes
  useEffect(() => {
    if (booking) {
      setFormData({
        booking_id: booking.booking_id,
        status: booking.status,
        event_type: booking.event_type,
        event_date: booking.event_date.split("T")[0], // Extract date part
        address: booking.address || booking.client_address || "",
        deposit_amount: typeof booking.deposit_amount === "string" 
          ? parseFloat(booking.deposit_amount) 
          : booking.deposit_amount,
        total_amount: typeof booking.total_amount === "string"
          ? parseFloat(booking.total_amount)
          : booking.total_amount,
        special_requests: booking.special_requests || "",
        notes: booking.notes || "",
      });
      setErrors({});
    }
  }, [booking]);


  const updateBookingMutation = useMutation({
    mutationFn: async (bookingData: UpdateBookingRequest) => {
      const token = (session as any)?.accessToken;
      if (!token) {
        throw new Error("ត្រូវការការផ្ទៀងផ្ទាត់។ សូមចូលគណនីម្តងទៀត។");
      }
      return await updateBooking(bookingData, token);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myBookings"] });
      queryClient.invalidateQueries({ queryKey: ["bandBookings"] });
      queryClient.invalidateQueries({ queryKey: ["bands"] });
      toast.success("ការកក់ត្រូវបានធ្វើបច្ចុប្បន្នភាពដោយជោគជ័យ!");
      onUpdateSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      const errorMsg =
        error?.message ||
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "មិនអាចធ្វើបច្ចុប្បន្នភាពការកក់បានទេ។ សូមព្យាយាមម្តងទៀត។";
      toast.error(errorMsg);
      setErrors({ submit: errorMsg });
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "deposit_amount" || name === "total_amount"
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

    if (!formData.event_type?.trim()) {
      newErrors.event_type = "ប្រភេទព្រឹត្តិការណ៍ត្រូវបានទាមទារ";
    }
    if (!formData.event_date) {
      newErrors.event_date = "កាលបរិច្ឆេទព្រឹត្តិការណ៍ត្រូវបានទាមទារ";
    }
    if (!formData.address?.trim()) {
      newErrors.address = "អាសយដ្ឋានត្រូវបានទាមទារ";
    }
    if (formData.deposit_amount !== undefined && formData.deposit_amount < 0) {
      newErrors.deposit_amount = "ចំនួនប្រាក់កក់មិនអាចអវិជ្ជមានបានទេ";
    }
    if (formData.total_amount !== undefined && formData.total_amount < 0) {
      newErrors.total_amount = "ចំនួនទឹកប្រាក់សរុបមិនអាចអវិជ្ជមានបានទេ";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Prepare update payload - remove undefined/null values and ensure proper types
    const updatePayload: UpdateBookingRequest = {
      booking_id: formData.booking_id,
      status: formData.status || "pending",
      event_type: formData.event_type,
      event_date: formData.event_date,
      address: formData.address,
    };

    // Only include these fields if they have values
    if (formData.deposit_amount !== undefined && formData.deposit_amount !== null) {
      updatePayload.deposit_amount = formData.deposit_amount;
    }
    if (formData.total_amount !== undefined && formData.total_amount !== null) {
      updatePayload.total_amount = formData.total_amount;
    }
    if (formData.special_requests) {
      updatePayload.special_requests = formData.special_requests;
    }
    if (formData.notes) {
      updatePayload.notes = formData.notes;
    }

    console.log("Submitting booking update:", updatePayload);
    updateBookingMutation.mutate(updatePayload);
  };

  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 backdrop-blur-sm bg-black/30 transition-opacity"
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
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">ធ្វើបច្ចុប្បន្នភាពការកក់</h2>
                <p className="text-indigo-100 text-sm mt-1">
                  លេខសម្គាល់ការកក់: {booking.booking_id}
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
          </div>

          {/* Content */}
          <div className="p-6">
            <form onSubmit={handleSubmit}>
              {errors.submit && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800 text-sm">{errors.submit}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Event Type */}
                <div>
                  <label
                    htmlFor="event_type"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    ប្រភេទព្រឹត្តិការណ៍ <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="event_type"
                    name="event_type"
                    value={formData.event_type || ""}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                      errors.event_type ? "border-red-500" : "border-gray-300"
                    }`}
                  >
                    <option value="">ជ្រើសរើសប្រភេទព្រឹត្តិការណ៍</option>
                    <option value="Wedding">ពិធីរៀបអាពាហ៍ពិពាហ៍</option>
                    <option value="Birthday">ពិធីខួបកំណើត</option>
                    <option value="Corporate">ក្រុមហ៊ុន</option>
                    <option value="Concert">ការប្រគំតន្ត្រី</option>
                    <option value="Festival">ពិធីបុណ្យ</option>
                    <option value="Private Party">ឡើងកេហដ្ឋាន</option>
                    <option value="Modern">ទំនើប</option>
                    <option value="Other">ផ្សេងៗ</option>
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
                    កាលបរិច្ឆេទ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="event_date"
                    name="event_date"
                    value={formData.event_date || ""}
                    onChange={handleChange}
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
                    អាសយដ្ឋាន <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address || ""}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                      errors.address ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="បញ្ចូលអាសយដ្ឋានព្រឹត្តិការណ៍"
                  />
                  {errors.address && (
                    <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                  )}
                </div>

                {/* Total Amount */}
                <div>
                  <label
                    htmlFor="total_amount"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    ចំនួនទឹកប្រាក់សរុប ($)
                  </label>
                  <input
                    type="number"
                    id="total_amount"
                    name="total_amount"
                    value={formData.total_amount === 0 ? "" : formData.total_amount || ""}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                      errors.total_amount ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="0.00"
                  />
                  {errors.total_amount && (
                    <p className="mt-1 text-sm text-red-600">{errors.total_amount}</p>
                  )}
                </div>

                {/* Deposit Amount */}
                <div>
                  <label
                    htmlFor="deposit_amount"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    ប្រាក់កក់ ($)
                  </label>
                  <input
                    type="number"
                    id="deposit_amount"
                    name="deposit_amount"
                    value={formData.deposit_amount === 0 ? "" : formData.deposit_amount || ""}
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
                    ស្ថានភាព <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status || "pending"}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="pending">កំពុងរង់ចាំ</option>
                    <option value="confirm">បញ្ជាក់</option>
                    <option value="confirmed">បានបញ្ជាក់</option>
                    <option value="cancelled">បានលុបចោល</option>
                    <option value="completed">បានបញ្ចប់</option>
                  </select>
                </div>
              </div>

              {/* Special Requests */}
              <div className="mt-4">
                <label
                  htmlFor="special_requests"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  សំណើពិសេស
                </label>
                <textarea
                  id="special_requests"
                  name="special_requests"
                  value={formData.special_requests || ""}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="សំណើពិសេស ឬតម្រូវការណាមួយ..."
                />
              </div>

              {/* Notes */}
              <div className="mt-4">
                <label
                  htmlFor="notes"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  ចំណាំ
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes || ""}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="ចំណាំបន្ថែម ឬព័ត៌មាន..."
                />
              </div>

              {/* Submit Button */}
              <div className="mt-6 flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  disabled={updateBookingMutation.isPending}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updateBookingMutation.isPending ? "កំពុងធ្វើបច្ចុប្បន្នភាព..." : "ធ្វើបច្ចុប្បន្នភាពការកក់"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
