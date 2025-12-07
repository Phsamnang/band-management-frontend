"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Sidebar from "../../components/Sidebar";
import BookingsModal from "../../components/BookingsModal";
import {
  fetchBands,
  createBand,
  updateBand,
  deleteBand,
  type Band,
  type CreateBandRequest,
  type UpdateBandRequest,
} from "../../lib/api";

export default function BandManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBand, setEditingBand] = useState<Band | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [viewingBookingsBandId, setViewingBookingsBandId] = useState<number | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push('/');
    }
  }, [status, router]);

  const { data: bands = [], isLoading, isError } = useQuery<Band[]>({
    queryKey: ["bands"],
    queryFn: () => fetchBands(),
    enabled: status === "authenticated" && !!session,
  });

  const createMutation = useMutation({
    mutationFn: (bandData: CreateBandRequest) => {
      const token = session?.accessToken;
      return createBand(bandData, token);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bands"] });
      setIsModalOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (bandData: UpdateBandRequest) => {
      const token = session?.accessToken;
      return updateBand(bandData, token);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bands"] });
      setIsModalOpen(false);
      setEditingBand(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (bandId: number) => {
      const token = session?.accessToken;
      return deleteBand(bandId, token);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bands"] });
      setDeleteConfirm(null);
    },
  });

  const [formData, setFormData] = useState<CreateBandRequest>({
    band_name: "",
    genre: "",
    number_of_members: 0,
    contact_person: "",
    phone: "",
    website: "",
    price: 0,
    is_active: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setFormData({
      band_name: "",
      genre: "",
      number_of_members: 0,
      contact_person: "",
      phone: "",
      website: "",
      price: 0,
      is_active: true,
    });
    setErrors({});
    setEditingBand(null);
  };

  const handleOpenModal = (band?: Band) => {
    if (band) {
      setEditingBand(band);
      setFormData({
        band_name: band.band_name,
        genre: band.genre,
        number_of_members: band.number_of_members,
        contact_person: band.contact_person,
        phone: band.phone,
        website: band.website || "",
        price: band.price || 0,
        is_active: band.is_active,
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "number_of_members" || name === "price"
          ? parseFloat(value) || 0
          : value,
    }));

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

    if (!formData.band_name.trim()) {
      newErrors.band_name = "Band name is required";
    }
    if (!formData.genre.trim()) {
      newErrors.genre = "Genre is required";
    }
    if (formData.number_of_members <= 0) {
      newErrors.number_of_members = "Number of members must be greater than 0";
    }
    if (!formData.contact_person.trim()) {
      newErrors.contact_person = "Contact person is required";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (editingBand) {
      updateMutation.mutate({
        band_id: editingBand.band_id,
        ...formData,
      });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (bandId: number) => {
    deleteMutation.mutate(bandId);
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar />
        <main className="flex-1 lg:ml-0 overflow-x-hidden pt-16 lg:pt-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600">Loading...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <main className="flex-1 lg:ml-0 overflow-x-hidden pt-16 lg:pt-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Band Management</h1>
                <p className="text-gray-600 mt-1">Manage your bands and their information</p>
              </div>
              <button
                onClick={() => handleOpenModal()}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add New Band
              </button>
            </div>
          </div>

          {/* Error State */}
          {isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">Failed to load bands. Please try again later.</p>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-4 text-gray-600">Loading bands...</p>
            </div>
          )}

          {/* Bands List */}
          {!isLoading && !isError && (
            <>
              {bands.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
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
                      d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                    />
                  </svg>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No bands found</h3>
                  <p className="text-gray-600 mb-6">Get started by creating your first band.</p>
                  <button
                    onClick={() => handleOpenModal()}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Add New Band
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {bands.map((band) => (
                    <div
                      key={band.band_id}
                      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div className={`p-6 ${band.is_active ? 'bg-gradient-to-r from-indigo-600 to-purple-600' : 'bg-gray-400'}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-1">{band.band_name}</h3>
                            <p className="text-indigo-100 text-sm">{band.genre}</p>
                          </div>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              band.is_active
                                ? "bg-white/20 text-white"
                                : "bg-gray-500 text-white"
                            }`}
                          >
                            {band.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="space-y-3 mb-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <span>{band.number_of_members} members</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span>{band.contact_person}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            <span>{band.phone}</span>
                          </div>
                          {band.rating && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              <span>Rating: {band.rating}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                          <button
                            onClick={() => router.push(`/bands/${band.band_id}`)}
                            className="flex-1 px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          >
                            View
                          </button>
                          <button
                            onClick={() => setViewingBookingsBandId(band.band_id)}
                            className="flex-1 px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          >
                            Bookings
                          </button>
                          <button
                            onClick={() => handleOpenModal(band)}
                            className="flex-1 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(band.band_id)}
                            className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Create/Edit Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 overflow-y-auto">
              <div className="flex items-center justify-center min-h-screen px-4">
                <div
                  className="fixed inset-0 backdrop-blur-sm bg-white/10 transition-opacity"
                  onClick={handleCloseModal}
                ></div>
                <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full p-8 z-10">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {editingBand ? "Edit Band" : "Create New Band"}
                    </h2>
                    <button
                      onClick={handleCloseModal}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {(createMutation.isError || updateMutation.isError) && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-800 text-sm">
                          {createMutation.error instanceof Error
                            ? createMutation.error.message
                            : updateMutation.error instanceof Error
                            ? updateMutation.error.message
                            : "An error occurred"}
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Band Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="band_name"
                          value={formData.band_name}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                            errors.band_name ? "border-red-500" : "border-gray-300"
                          }`}
                          placeholder="Enter band name"
                        />
                        {errors.band_name && (
                          <p className="mt-1 text-sm text-red-600">{errors.band_name}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Genre <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="genre"
                          value={formData.genre}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                            errors.genre ? "border-red-500" : "border-gray-300"
                          }`}
                          placeholder="e.g., Rock, Pop, Jazz"
                        />
                        {errors.genre && (
                          <p className="mt-1 text-sm text-red-600">{errors.genre}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Number of Members <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          name="number_of_members"
                          value={formData.number_of_members}
                          onChange={handleChange}
                          min="1"
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                            errors.number_of_members ? "border-red-500" : "border-gray-300"
                          }`}
                        />
                        {errors.number_of_members && (
                          <p className="mt-1 text-sm text-red-600">{errors.number_of_members}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Contact Person <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="contact_person"
                          value={formData.contact_person}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                            errors.contact_person ? "border-red-500" : "border-gray-300"
                          }`}
                          placeholder="Contact person name"
                        />
                        {errors.contact_person && (
                          <p className="mt-1 text-sm text-red-600">{errors.contact_person}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
                            errors.phone ? "border-red-500" : "border-gray-300"
                          }`}
                          placeholder="Phone number"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Price ($)
                        </label>
                        <input
                          type="number"
                          name="price"
                          value={formData.price || ""}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="0.00"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Website
                        </label>
                        <input
                          type="url"
                          name="website"
                          value={formData.website}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="https://example.com"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            name="is_active"
                            checked={formData.is_active}
                            onChange={handleChange}
                            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-gray-700">Active</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={handleCloseModal}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={createMutation.isPending || updateMutation.isPending}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {createMutation.isPending || updateMutation.isPending
                          ? "Saving..."
                          : editingBand
                          ? "Update Band"
                          : "Create Band"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Bookings View Modal */}
          <BookingsModal
            isOpen={viewingBookingsBandId !== null}
            onClose={() => setViewingBookingsBandId(null)}
            bandId={viewingBookingsBandId || 0}
            bandName={bands.find((b) => b.band_id === viewingBookingsBandId)?.band_name}
          />

          {/* Delete Confirmation Modal */}
          {deleteConfirm && (
            <div className="fixed inset-0 z-50 overflow-y-auto">
              <div className="flex items-center justify-center min-h-screen px-4">
                <div
                  className="fixed inset-0 backdrop-blur-sm bg-white/10 transition-opacity"
                  onClick={() => setDeleteConfirm(null)}
                ></div>
                <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-8 z-10">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Delete Band</h3>
                  <p className="text-gray-600 mb-6">
                    Are you sure you want to delete this band? This action cannot be undone.
                  </p>
                  {deleteMutation.isError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                      <p className="text-red-800 text-sm">
                        {deleteMutation.error instanceof Error
                          ? deleteMutation.error.message
                          : "Failed to delete band"}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center justify-end gap-4">
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDelete(deleteConfirm)}
                      disabled={deleteMutation.isPending}
                      className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {deleteMutation.isPending ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

