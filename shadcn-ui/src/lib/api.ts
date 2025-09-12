const API_BASE_URL = 'http://localhost:5000/api';

// API Response types
interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Auth types
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface LoginResponse {
  token: string;
  user: User;
}

// Service types
interface Service {
  id: number;
  name: string;
  description?: string;
  price: number;
  duration: number;
  category: string;
  image_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Staff types
interface Staff {
  id: number;
  name: string;
  email: string;
  phone?: string;
  position: string;
  salary?: number;
  hire_date?: string;
  avatar?: string;
  skills?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Customer types
interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  date_of_birth?: string;
  gender?: string;
  notes?: string;
  total_visits: number;
  total_spent: number;
  last_visit?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

// Booking types
interface Booking {
  id: number;
  customer_id: number;
  service_id: number;
  staff_id: number;
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes?: string;
  total_amount: number;
  payment_status: string;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  service_name?: string;
  staff_name?: string;
}

// API Client class
class ApiClient {
  private baseURL: string;
  private token: string | null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth methods
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.success && response.data) {
      this.token = response.data.token;
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return response.data;
    }

    throw new Error(response.message || 'Login failed');
  }

  async logout(): Promise<void> {
    this.token = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.request<{ user: User }>('/auth/me');
    if (response.success && response.data) {
      return response.data.user;
    }
    throw new Error(response.message || 'Failed to get current user');
  }

  // Services methods
  async getServices(page = 1, limit = 10): Promise<{ data: Service[]; pagination: any }> {
    const response = await this.request<Service[]>(`/services?page=${page}&limit=${limit}`);
    if (response.success) {
      return {
        data: response.data || [],
        pagination: response.pagination
      };
    }
    throw new Error(response.message || 'Failed to fetch services');
  }

  async getService(id: number): Promise<Service> {
    const response = await this.request<Service>(`/services/${id}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to fetch service');
  }

  async createService(service: Omit<Service, 'id' | 'created_at' | 'updated_at' | 'is_active'>): Promise<Service> {
    const response = await this.request<Service>('/services', {
      method: 'POST',
      body: JSON.stringify(service),
    });
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to create service');
  }

  async updateService(id: number, service: Partial<Service>): Promise<Service> {
    const response = await this.request<Service>(`/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(service),
    });
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to update service');
  }

  async deleteService(id: number): Promise<void> {
    const response = await this.request(`/services/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete service');
    }
  }

  // Staff methods
  async getStaff(page = 1, limit = 10): Promise<{ data: Staff[]; pagination: any }> {
    const response = await this.request<Staff[]>(`/staff?page=${page}&limit=${limit}`);
    if (response.success) {
      return {
        data: response.data || [],
        pagination: response.pagination
      };
    }
    throw new Error(response.message || 'Failed to fetch staff');
  }

  async getStaffMember(id: number): Promise<Staff> {
    const response = await this.request<Staff>(`/staff/${id}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to fetch staff member');
  }

  async createStaff(staff: Omit<Staff, 'id' | 'created_at' | 'updated_at' | 'is_active'>): Promise<Staff> {
    const response = await this.request<Staff>('/staff', {
      method: 'POST',
      body: JSON.stringify(staff),
    });
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to create staff member');
  }

  async updateStaff(id: number, staff: Partial<Staff>): Promise<Staff> {
    const response = await this.request<Staff>(`/staff/${id}`, {
      method: 'PUT',
      body: JSON.stringify(staff),
    });
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to update staff member');
  }

  async deleteStaff(id: number): Promise<void> {
    const response = await this.request(`/staff/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete staff member');
    }
  }

  // Customers methods
  async getCustomers(page = 1, limit = 10): Promise<{ data: Customer[]; pagination: any }> {
    const response = await this.request<{ data: Customer[]; pagination: any }>(`/customers?page=${page}&limit=${limit}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to fetch customers');
  }

  async getCustomer(id: number): Promise<Customer> {
    const response = await this.request<Customer>(`/customers/${id}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to fetch customer');
  }

  async createCustomer(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at' | 'total_visits' | 'total_spent' | 'last_visit' | 'status'>): Promise<Customer> {
    const response = await this.request<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to create customer');
  }

  async updateCustomer(id: number, customer: Partial<Customer>): Promise<Customer> {
    const response = await this.request<Customer>(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to update customer');
  }

  async deleteCustomer(id: number): Promise<void> {
    const response = await this.request(`/customers/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete customer');
    }
  }

  // Bookings methods
  async getBookings(page = 1, limit = 10): Promise<{ bookings: Booking[]; pagination: any }> {
    const response = await this.request<{ bookings: Booking[]; pagination: any }>(`/bookings?page=${page}&limit=${limit}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to fetch bookings');
  }

  async getBooking(id: number): Promise<{ booking: Booking; payments: any[] }> {
    const response = await this.request<{ booking: Booking; payments: any[] }>(`/bookings/${id}`);
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to fetch booking');
  }

  async createBooking(booking: Omit<Booking, 'id' | 'created_at' | 'updated_at' | 'status' | 'payment_status' | 'total_amount'>): Promise<Booking> {
    const response = await this.request<{ booking: Booking }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(booking),
    });
    if (response.success && response.data) {
      return response.data.booking;
    }
    throw new Error(response.message || 'Failed to create booking');
  }

  async updateBooking(id: number, booking: Partial<Booking>): Promise<Booking> {
    const response = await this.request<{ booking: Booking }>(`/bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(booking),
    });
    if (response.success && response.data) {
      return response.data.booking;
    }
    throw new Error(response.message || 'Failed to update booking');
  }

  async deleteBooking(id: number): Promise<void> {
    const response = await this.request(`/bookings/${id}`, {
      method: 'DELETE',
    });
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete booking');
    }
  }

  // Dashboard methods
  async getDashboardStats(): Promise<any> {
    const response = await this.request('/dashboard/stats');
    if (response.success && response.data) {
      return response.data;
    }
    throw new Error(response.message || 'Failed to fetch dashboard stats');
  }
}

// Create and export API client instance
const api = new ApiClient(API_BASE_URL);

export default api;
export type {
  ApiResponse,
  User,
  LoginResponse,
  Service,
  Staff,
  Customer,
  Booking
};