import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Client {
  client_id: number;
  name: string;
  phone: string;
  address: string;
}

export interface BandInfo {
  band_id: number;
  band_name: string;
  genre: string;
  contact_person: string;
  phone: string;
}

export interface Booking {
  booking_id: number;
  band_id?: number;
  client_id: number;
  event_type: string;
  event_date: string;
  start_time?: string;
  end_time?: string;
  status: 'pending' | 'confirm' | 'confirmed' | 'cancelled' | 'completed';
  total_amount: string | number;
  deposit_amount: string | number;
  balance_due?: string | number | null;
  special_requests?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  client_name?: string;
  client_phone?: string;
  client_address?: string;
  address?: string;
  band?: BandInfo;
  client?: Client;
}

export interface Band {
  band_id: number;
  band_name: string;
  genre: string;
  number_of_members: number;
  contact_person: string;
  phone: string;
  website: string;
  rating: string;
  price?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  bookings?: Booking[];
}

export const fetchBands = async (bandName?: string, eventDate?: string): Promise<Band[]> => {
  try {
    const params: Record<string, string> = {};
    
    if (bandName && bandName.trim()) {
      params.band_name = bandName.trim();
    }
    
    if (eventDate) {
      params.date = eventDate;
    }
    
    const response = await apiClient.get('/bands', {
      params
    });
    
    // API returns { data: [...] }
    const bandsData = response.data.data || response.data;
    return Array.isArray(bandsData) ? bandsData : [];
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to fetch bands'
      );
    }
    throw error;
  }
};

export const fetchBandById = async (id: number): Promise<Band> => {
  try {
    const response = await apiClient.get(`/bands/${id}`);
    
    // API returns { data: {...} }
    return response.data.data || response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to fetch band'
      );
    }
    throw error;
  }
};

export const fetchBandBookings = async (bandId: number): Promise<Booking[]> => {
  try {
    const response = await apiClient.get(`/bands/${bandId}/bookings`);
    
    // API returns { data: [...] }
    const bookingsData = response.data.data || response.data;
    return Array.isArray(bookingsData) ? bookingsData : [];
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to fetch band bookings'
      );
    }
    throw error;
  }
};

export interface CreateBookingRequest {
  band_id: number;
  client_id?: number;
  client_name?: string;
  event_type: string;
  event_date: string;
  address: string;
  phone_number: string;
  status?: 'pending' | 'confirm' | 'confirmed' | 'cancelled' | 'completed';
  deposit_amount: number;
  special_requests?: string;
  notes?: string;
}

export const createBooking = async (bookingData: CreateBookingRequest): Promise<Booking> => {
  try {
    const response = await apiClient.post('/bookings', bookingData);
    
    // API returns { data: {...} }
    return response.data.data || response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to create booking'
      );
    }
    throw error;
  }
};

export interface UpdateBookingRequest {
  booking_id: number;
  status?: 'pending' | 'confirm' | 'confirmed' | 'cancelled' | 'completed';
  [key: string]: any;
}

export const updateBooking = async (bookingData: UpdateBookingRequest, token?: string): Promise<Booking> => {
  try {
    const { booking_id } = bookingData;
    
    if (!booking_id) {
      throw new Error("Booking ID is required for update");
    }
    
    // Prepare headers with authorization if token is provided
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const config = {
      headers,
    };
    
    // Use PUT /bookings/{id} with full booking data
    // Clean up the payload - remove undefined and null values but keep empty strings for optional fields
    const cleanedPayload = Object.fromEntries(
      Object.entries(bookingData).filter(([_, value]) => value !== undefined && value !== null)
    );
    
    console.log(`Updating booking ${booking_id}`);
    console.log(`Endpoint: PUT /bookings/${booking_id}`);
    console.log(`Payload:`, cleanedPayload);
    
    const response = await apiClient.put(`/bookings/${booking_id}`, cleanedPayload, config);
    
    // API returns { data: {...} }
    return response.data.data || response.data;
  } catch (error: any) {
    // Log the raw error first
    console.error('Raw booking update error:', error);
    console.error('Error type:', typeof error);
    console.error('Error constructor:', error?.constructor?.name);
    
    if (axios.isAxiosError(error)) {
      const errorDetails = {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        code: error.code,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers,
        },
      };
      console.error('Axios error details:', JSON.stringify(errorDetails, null, 2));
      
      // Extract error message from various possible locations
      const errorMessage = 
        error.response?.data?.message || 
        error.response?.data?.error ||
        error.response?.data?.detail ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message || 
        `Failed to update booking (Status: ${error.response?.status || 'Unknown'})`;
      
      throw new Error(errorMessage);
    }
    
    // Handle non-Axios errors
    const errorMessage = error?.message || String(error) || 'Failed to update booking';
    console.error('Non-Axios error:', errorMessage);
    throw new Error(errorMessage);
  }
};

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email?: string;
  password: string;
  [key: string]: any;
}

export interface User {
  user_id?: number;
  id?: number;
  username: string;
  email?: string;
  [key: string]: any;
}

export const login = async (credentials: LoginRequest): Promise<User> => {
  try {
    const response = await apiClient.post('/users/login', credentials);
    
    // API returns { message: '...', data: {...} }
    return response.data.data || response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Login failed'
      );
    }
    throw error;
  }
};

export const register = async (userData: RegisterRequest): Promise<User> => {
  try {
    const response = await apiClient.post('/users/register', userData);
    
    // API returns { message: '...', data: {...} }
    return response.data.data || response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Registration failed'
      );
    }
    throw error;
  }
};

export interface CreateBandRequest {
  band_name: string;
  genre: string;
  number_of_members: number;
  contact_person: string;
  phone: string;
  website?: string;
  price?: number;
  rating?: string;
  is_active?: boolean;
}

export interface UpdateBandRequest extends Partial<CreateBandRequest> {
  band_id: number;
}

export const createBand = async (bandData: CreateBandRequest, token?: string): Promise<Band> => {
  try {
    const config = token
      ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      : {};
    
    const response = await apiClient.post('/bands', bandData, config);
    
    // API returns { data: {...} }
    return response.data.data || response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to create band'
      );
    }
    throw error;
  }
};

export const updateBand = async (bandData: UpdateBandRequest, token?: string): Promise<Band> => {
  try {
    const { band_id, ...updateData } = bandData;
    const config = token
      ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      : {};
    
    const response = await apiClient.put(`/bands/${band_id}`, updateData, config);
    
    // API returns { data: {...} }
    return response.data.data || response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to update band'
      );
    }
    throw error;
  }
};

export const deleteBand = async (bandId: number, token?: string): Promise<void> => {
  try {
    const config = token
      ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      : {};
    
    await apiClient.delete(`/bands/${bandId}`, config);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to delete band'
      );
    }
    throw error;
  }
};

export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface BookingStats {
  total_booking: number;
  total_confirm: number;
  total_pending: number;
  total_completed: number;
}

export interface MyBookingsResponse {
  bookings: Booking[];
  pagination: PaginationInfo;
  stats?: BookingStats;
}

export const fetchMyBookings = async (
  page: number = 1,
  limit: number = 10,
  token?: string
): Promise<MyBookingsResponse> => {
  try {
    const config = token
      ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      : {};
    
    const response = await apiClient.get(
      `/bookings/my-bookings?page=${page}&limit=${limit}`,
      config
    );
    
    // API returns { data: { bookings: [...], pagination: {...}, stats: {...} } }
    const responseData = response.data.data || response.data;
    return {
      bookings: responseData.bookings || [],
      pagination: responseData.pagination || {
        currentPage: 1,
        pageSize: limit,
        totalCount: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
      stats: responseData.stats || {
        total_booking: 0,
        total_confirm: 0,
        total_pending: 0,
        total_completed: 0,
      },
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message || 
        error.message || 
        'Failed to fetch bookings'
      );
    }
    throw error;
  }
};


