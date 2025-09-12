const API_BASE_URL = 'http://localhost:5000/api';

// Types
export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  notes?: string;
  total_visits: number;
  total_spent: number;
  last_visit?: string;
  status: 'active' | 'inactive' | 'vip';
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  is_active: boolean;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Staff {
  id: number;
  name: string;
  email: string;
  phone: string;
  position: string;
  salary: number;
  hire_date: string;
  is_active: boolean;
  avatar?: string;
  skills?: string;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  customer_id: number;
  staff_id: number;
  service_id: number;
  appointment_date: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  notes?: string;
  total_amount: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DashboardStats {
  totalCustomers: number;
  totalBookings: number;
  totalRevenue: number;
  totalServices: number;
  recentBookings: Booking[];
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
  }>;
  topServices: Array<{
    name: string;
    bookings: number;
  }>;
}

export interface CreateBookingRequest {
  customer_id: number;
  staff_id: number;
  service_id: number;
  appointment_date: string;
  notes?: string;
  total_amount: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

// Token management
const getToken = (): string | null => {
  return localStorage.getItem('token');
};

const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

const clearToken = (): void => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Auth functions
export const authAPI = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Đăng nhập thất bại');
    }

    const data = await response.json();
    
    // Store token and user in localStorage
    if (data.token) {
      setToken(data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    
    return data;
  },

  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Đăng ký thất bại');
    }

    const data = await response.json();
    
    // Store token and user in localStorage
    if (data.token) {
      setToken(data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    
    return data;
  },

  logout() {
    clearToken();
  },

  getToken(): string | null {
    return getToken();
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated(): boolean {
    return !!getToken();
  }
};

// Customer API
export const customersAPI = {
  async getAll(page = 1, limit = 10): Promise<ApiResponse<Customer>> {
    const response = await fetch(`${API_BASE_URL}/customers?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách khách hàng');
    }

    return response.json();
  },

  async getById(id: number): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải thông tin khách hàng');
    }

    const result = await response.json();
    return result.data || result;
  },

  async create(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at' | 'total_visits' | 'total_spent'>): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(customer),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo khách hàng');
    }

    const result = await response.json();
    return result.data || result;
  },

  async update(id: number, customer: Partial<Customer>): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(customer),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể cập nhật khách hàng');
    }

    const result = await response.json();
    return result.data || result;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể xóa khách hàng');
    }
  },
};

// Service API
export const servicesAPI = {
  async getAll(page = 1, limit = 10): Promise<ApiResponse<Service>> {
    const response = await fetch(`${API_BASE_URL}/services?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách dịch vụ');
    }

    return response.json();
  },

  async getById(id: number): Promise<Service> {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải thông tin dịch vụ');
    }

    const result = await response.json();
    return result.data || result;
  },

  async create(service: Omit<Service, 'id' | 'created_at' | 'updated_at'>): Promise<Service> {
    const response = await fetch(`${API_BASE_URL}/services`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(service),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo dịch vụ');
    }

    const result = await response.json();
    return result.data || result;
  },

  async update(id: number, service: Partial<Service>): Promise<Service> {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(service),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể cập nhật dịch vụ');
    }

    const result = await response.json();
    return result.data || result;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể xóa dịch vụ');
    }
  },
};

// Staff API
export const staffAPI = {
  async getAll(page = 1, limit = 10): Promise<ApiResponse<Staff>> {
    const response = await fetch(`${API_BASE_URL}/staff?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách nhân viên');
    }

    return response.json();
  },

  async getById(id: number): Promise<Staff> {
    const response = await fetch(`${API_BASE_URL}/staff/${id}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải thông tin nhân viên');
    }

    const result = await response.json();
    return result.data || result;
  },

  async create(staff: Omit<Staff, 'id' | 'created_at' | 'updated_at'>): Promise<Staff> {
    const response = await fetch(`${API_BASE_URL}/staff`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(staff),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo nhân viên');
    }

    const result = await response.json();
    return result.data || result;
  },

  async update(id: number, staff: Partial<Staff>): Promise<Staff> {
    const response = await fetch(`${API_BASE_URL}/staff/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(staff),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể cập nhật nhân viên');
    }

    const result = await response.json();
    return result.data || result;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/staff/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể xóa nhân viên');
    }
  },
};

// Booking API
export const bookingsAPI = {
  async getAll(page = 1, limit = 10): Promise<ApiResponse<Booking>> {
    const response = await fetch(`${API_BASE_URL}/bookings?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách đặt lịch');
    }

    return response.json();
  },

  async getById(id: number): Promise<Booking> {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải thông tin đặt lịch');
    }

    const result = await response.json();
    return result.data || result;
  },

  async create(booking: CreateBookingRequest): Promise<Booking> {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(booking),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo đặt lịch');
    }

    const result = await response.json();
    return result.data || result;
  },

  async update(id: number, booking: Partial<Booking>): Promise<Booking> {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(booking),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể cập nhật đặt lịch');
    }

    const result = await response.json();
    return result.data || result;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể xóa đặt lịch');
    }
  },
};

// Dashboard API
export const dashboardAPI = {
  async getStats(): Promise<DashboardStats> {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải thống kê dashboard');
    }

    return response.json();
  },
};

// Health check
export const healthAPI = {
  check: async () => {
    return await fetch('http://localhost:5000/health').then(res => res.json());
  },
};

// API Service object for compatibility
export const apiService = {
  auth: authAPI,
  customers: customersAPI,
  services: servicesAPI,
  staff: staffAPI,
  bookings: bookingsAPI,
  dashboard: dashboardAPI,
  health: healthAPI,
};

// Export all APIs
export default {
  auth: authAPI,
  customers: customersAPI,
  services: servicesAPI,
  staff: staffAPI,
  bookings: bookingsAPI,
  dashboard: dashboardAPI,
  health: healthAPI,
  apiService,
};