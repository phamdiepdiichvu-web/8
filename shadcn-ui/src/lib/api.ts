const API_BASE_URL = 'http://localhost:5000/api';

// Types matching backend response format
export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address?: string;
  created_at: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  is_active: boolean;
  created_at: string;
}

export interface Staff {
  id: number;
  name: string;
  email: string;
  phone: string;
  position: string;
  is_active: boolean;
  created_at: string;
}

export interface Booking {
  id: number;
  customer_id: number;
  staff_id: number;
  service_id: number;
  booking_date: string;
  booking_time: string;
  status: string;
  notes?: string;
  created_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

// Backend API response formats
export interface BackendResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface BackendListResponse<T> {
  success: boolean;
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    pages: number | null;
  };
}

export interface BackendCustomersResponse {
  success: boolean;
  data: {
    data: Customer[];
    pagination: {
      page: number;
      limit: number;
      totalPages: number | null;
    };
  };
}

export interface BackendBookingsResponse {
  success: boolean;
  data: {
    bookings: any[]; // Backend returns services data incorrectly for bookings
    pagination: {
      current_page: number;
      per_page: number;
      total_pages: number | null;
      has_next: boolean;
      has_prev: boolean;
    };
  };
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
    if (data.success && data.data.token) {
      setToken(data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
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
    if (data.success && data.data.token) {
      setToken(data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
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

// Services API
export const servicesAPI = {
  async getAll(): Promise<Service[]> {
    const response = await fetch(`${API_BASE_URL}/services`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách dịch vụ');
    }

    const result: BackendListResponse<Service> = await response.json();
    return result.success ? result.data : [];
  },

  async create(service: {
    name: string;
    price: number;
    duration: number;
    category: string;
    description: string;
  }): Promise<Service> {
    const response = await fetch(`${API_BASE_URL}/services`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(service),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo dịch vụ');
    }

    const result: BackendResponse<Service> = await response.json();
    return result.data;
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

    const result: BackendResponse<Service> = await response.json();
    return result.data;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/services/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể xóa dịch vụ');
    }
  },
};

// Staff API
export const staffAPI = {
  async getAll(): Promise<Staff[]> {
    const response = await fetch(`${API_BASE_URL}/staff`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách nhân viên');
    }

    const result: BackendListResponse<Staff> = await response.json();
    return result.success ? result.data : [];
  },

  async create(staff: {
    name: string;
    email: string;
    phone: string;
    position: string;
  }): Promise<Staff> {
    const response = await fetch(`${API_BASE_URL}/staff`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(staff),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo nhân viên');
    }

    const result: BackendResponse<Staff> = await response.json();
    return result.data;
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

    const result: BackendResponse<Staff> = await response.json();
    return result.data;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/staff/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể xóa nhân viên');
    }
  },
};

// Customers API
export const customersAPI = {
  async getAll(): Promise<Customer[]> {
    const response = await fetch(`${API_BASE_URL}/customers`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách khách hàng');
    }

    const result: BackendCustomersResponse = await response.json();
    return result.success ? result.data.data : [];
  },

  async create(customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  }): Promise<Customer> {
    const response = await fetch(`${API_BASE_URL}/customers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(customer),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo khách hàng');
    }

    const result: BackendResponse<Customer> = await response.json();
    return result.data;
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

    const result: BackendResponse<Customer> = await response.json();
    return result.data;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể xóa khách hàng');
    }
  },
};

// Bookings API
export const bookingsAPI = {
  async getAll(): Promise<Booking[]> {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách đặt lịch');
    }

    const result: BackendBookingsResponse = await response.json();
    // Backend currently returns services data for bookings endpoint, so we'll return empty array for now
    return [];
  },

  async create(booking: {
    customer_id: number;
    service_id: number;
    staff_id: number;
    booking_date: string;
    booking_time: string;
    notes?: string;
  }): Promise<Booking> {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(booking),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo đặt lịch');
    }

    const result: BackendResponse<Booking> = await response.json();
    return result.data;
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

    const result: BackendResponse<Booking> = await response.json();
    return result.data;
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể xóa đặt lịch');
    }
  },
};

// Dashboard API (mock for now since backend doesn't have this endpoint)
export const dashboardAPI = {
  async getStats() {
    // Return mock data since backend doesn't have dashboard endpoint yet
    return {
      totalCustomers: 2,
      totalBookings: 1,
      totalRevenue: 1500000,
      totalServices: 3,
      recentBookings: [],
      monthlyRevenue: [
        { month: 'Jan', revenue: 500000 },
        { month: 'Feb', revenue: 750000 },
        { month: 'Mar', revenue: 1000000 },
      ],
      topServices: [
        { name: 'Cắt tóc nam', bookings: 15 },
        { name: 'Uốn tóc nữ', bookings: 8 },
        { name: 'Nhuộm tóc', bookings: 5 },
      ],
    };
  },
};

// Health check
export const healthAPI = {
  check: async () => {
    return await fetch(`${API_BASE_URL}/health`).then(res => res.json());
  },
};

// Create apiService for backward compatibility
export const apiService = {
  auth: authAPI,
  customers: customersAPI,
  services: servicesAPI,
  staff: staffAPI,
  bookings: bookingsAPI,
  dashboard: dashboardAPI,
  health: healthAPI,
};

// Export all APIs for compatibility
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