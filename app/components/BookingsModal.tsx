"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import {
  fetchBandBookings,
  updateBooking,
  type Band,
  type Booking,
  type UpdateBookingRequest,
} from "../lib/api";

interface BookingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bandId: number;
  bandName?: string;
}

// Helper function to translate event types to Khmer
const translateEventType = (eventType: string): string => {
  const translations: Record<string, string> = {
    "Wedding": "ពិធីរៀបអាពាហ៍ពិពាហ៍",
    "Birthday": "ពិធីខួបកំណើត",
    "Corporate": "ក្រុមហ៊ុន",
    "Concert": "ការប្រគំតន្ត្រី",
    "Festival": "ពិធីបុណ្យ",
    "Private Party": "ឡើងកេហដ្ឋាន",
    "Modern": "ទំនើប",
    "Other": "ផ្សេងៗ",
  };
  return translations[eventType] || eventType;
};

export default function BookingsModal({
  isOpen,
  onClose,
  bandId,
  bandName,
}: BookingsModalProps) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  // Fetch bookings only when modal is open
  const { data: bookings = [], isLoading } = useQuery<Booking[]>({
    queryKey: ["bandBookings", bandId],
    queryFn: () => fetchBandBookings(bandId),
    enabled: isOpen && bandId > 0,
  });

  const [updatingBookingId, setUpdatingBookingId] = useState<number | null>(null);

  const updateBookingMutation = useMutation({
    mutationFn: async (bookingData: UpdateBookingRequest) => {
      const token = session?.accessToken;
      if (!token) {
        throw new Error("ត្រូវការការផ្ទៀងផ្ទាត់។ សូមចូលគណនីម្តងទៀត។");
      }
      // Let the error bubble up from updateBooking - it already has good error handling
      const result = await updateBooking(bookingData, token);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bandBookings", bandId] });
      queryClient.invalidateQueries({ queryKey: ["band", bandId] });
      queryClient.invalidateQueries({ queryKey: ["bands"] });
      setUpdatingBookingId(null);
      toast.success("ស្ថានភាពការកក់ត្រូវបានធ្វើបច្ចុប្បន្នភាពដោយជោគជ័យ!");
    },
    onError: (error: any) => {
      console.error("Mutation error in BookingsModal:", error);
      console.error("Error details:", {
        message: error?.message,
        name: error?.name,
        stack: error?.stack,
        response: error?.response,
      });
      
      // Extract error message - the error should already be an Error object with a message
      const errorMsg = error?.message || 
                       error?.response?.data?.message ||
                       error?.response?.data?.error ||
                       "មិនអាចធ្វើបច្ចុប្បន្នភាពស្ថានភាពការកក់បានទេ។ សូមព្យាយាមម្តងទៀត។";
      
      toast.error(errorMsg);
      setUpdatingBookingId(null);
    },
  });

  const handleStatusChange = (bookingId: number, newStatus: string) => {
    if (!session?.accessToken) {
      toast.error("ត្រូវការការផ្ទៀងផ្ទាត់។ សូមចូលគណនីម្តងទៀត។");
      return;
    }
    
    setUpdatingBookingId(bookingId);
    updateBookingMutation.mutate({
      booking_id: bookingId,
      status: newStatus as
        | "pending"
        | "confirm"
        | "confirmed"
        | "cancelled"
        | "completed",
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 py-8">
        <div
          className="fixed inset-0 backdrop-blur-sm bg-white/10 transition-opacity"
          onClick={onClose}
        ></div>
        <div className="relative bg-white rounded-xl shadow-xl max-w-6xl w-full p-8 z-10 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                ការកក់សម្រាប់ {bandName || "ក្រុមតន្ត្រី"}
              </h3>
              <p className="text-gray-600 mt-1">
                {isLoading
                  ? "កំពុងផ្ទុក..."
                  : `រកឃើញ ${bookings.length} ${bookings.length === 1 ? "ការកក់" : "ការកក់"}`}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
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

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600">កំពុងផ្ទុកការកក់...</p>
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
              <p className="text-gray-600">រកមិនឃើញការកក់សម្រាប់ក្រុមតន្ត្រីនេះទេ។</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      កាលបរិច្ឆេទ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ប្រភេទព្រឹត្តិការណ៍
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      អតិថិជន
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      អាសយដ្ឋាន
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ស្ថានភាព
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ចំនួនទឹកប្រាក់សរុប
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ប្រាក់កក់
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
                        {translateEventType(booking.event_type)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div className="font-medium">
                            {booking.client_name || `អតិថិជន #${booking.client_id}`}
                          </div>
                          {booking.client_phone && (
                            <div className="text-gray-500 text-xs">
                              {booking.client_phone}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                        <div
                          className="truncate"
                          title={
                            booking.client_address || booking.address || "មិនមាន"
                          }
                        >
                          {booking.client_address || booking.address || "មិនមាន"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="relative inline-block">
                          <select
                            value={booking.status}
                            onChange={(e) => {
                              handleStatusChange(booking.booking_id, e.target.value);
                            }}
                            disabled={!session?.accessToken || updatingBookingId === booking.booking_id}
                            className={`px-2 py-1 text-xs font-semibold rounded-full border-0 focus:ring-2 focus:ring-indigo-500 appearance-none ${
                              !session?.accessToken || updatingBookingId === booking.booking_id
                                ? "opacity-50 cursor-not-allowed"
                                : "cursor-pointer"
                            } ${
                              booking.status === "confirmed" ||
                              booking.status === "confirm"
                                ? "bg-green-100 text-green-800"
                                : booking.status === "pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : booking.status === "cancelled"
                                ? "bg-red-100 text-red-800"
                                : booking.status === "completed"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                            style={{ zIndex: 1 }}
                          >
                            <option value="pending">កំពុងរង់ចាំ</option>
                            <option value="confirm">បញ្ជាក់</option>
                            <option value="confirmed">បានបញ្ជាក់</option>
                            <option value="cancelled">បានលុបចោល</option>
                            <option value="completed">បានបញ្ចប់</option>
                          </select>
                          {updatingBookingId === booking.booking_id && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-full">
                              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-indigo-600"></div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        $
                        {typeof booking.total_amount === "string"
                          ? parseFloat(booking.total_amount).toFixed(2)
                          : booking.total_amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        $
                        {typeof booking.deposit_amount === "string"
                          ? parseFloat(booking.deposit_amount).toFixed(2)
                          : booking.deposit_amount.toFixed(2)}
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
  );
}

