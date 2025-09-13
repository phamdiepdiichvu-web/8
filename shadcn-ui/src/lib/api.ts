const API_BASE_URL = 'http://localhost:5000/api';

// Types matching backend response format exactly
export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface Service {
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

export interface Staff {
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

export interface Customer {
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

export interface Booking {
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

// Backend response interfaces
interface BackendResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

interface BackendListResponse<T> {
  success: boolean;
  data?: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

interface BackendCustomersResponse {
  success: boolean;
  data?: {
    data: Customer[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

interface BackendBookingsResponse {
  success: boolean;
  data?: {
    bookings: Booking[];
    pagination: {
      current_page: number;
      per_page: number;
      total_items: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    };
  };
}

interface AuthResponse {
  success: boolean;
  message?: string;
  data?: {
    token: string;
    user: User;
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

// Auth API
export const authAPI = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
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

    const result: AuthResponse = await response.json();
    
    if (result.success && result.data) {
      setToken(result.data.token);
      localStorage.setItem('user', JSON.stringify(result.data.user));
      return result.data;
    }
    
    throw new Error(result.message || 'Đăng nhập thất bại');
  },

  async register(name: string, email: string, password: string): Promise<{ token: string; user: User }> {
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

    const result: AuthResponse = await response.json();
    
    if (result.success && result.data) {
      setToken(result.data.token);
      localStorage.setItem('user', JSON.stringify(result.data.user));
      return result.data;
    }
    
    throw new Error(result.message || 'Đăng ký thất bại');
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
      if (response.status === 401) {
        clearToken();
        throw new Error('Phiên đăng nhập đã hết hạn');
      }
      throw new Error('Không thể tải danh sách dịch vụ');
    }

    const result: BackendListResponse<Service> = await response.json();
    return result.success && result.data ? result.data : [];
  },

  async create(service: {
    name: string;
    price: number;
    duration: number;
    category: string;
    description?: string;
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
    if (result.success && result.data) {
      return result.data;
    }
    throw new Error(result.message || 'Không thể tạo dịch vụ');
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
    if (result.success && result.data) {
      return result.data;
    }
    throw new Error(result.message || 'Không thể cập nhật dịch vụ');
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

    const result: BackendResponse<any> = await response.json();
    if (!result.success) {
      throw new Error(result.message || 'Không thể xóa dịch vụ');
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
      if (response.status === 401) {
        clearToken();
        throw new Error('Phiên đăng nhập đã hết hạn');
      }
      throw new Error('Không thể tải danh sách nhân viên');
    }

    const result: BackendListResponse<Staff> = await response.json();
    return result.success && result.data ? result.data : [];
  },

  async create(staff: {
    name: string;
    email: string;
    phone: string;
    position: string;
    salary?: number;
    hire_date?: string;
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
    if (result.success && result.data) {
      return result.data;
    }
    throw new Error(result.message || 'Không thể tạo nhân viên');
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
    if (result.success && result.data) {
      return result.data;
    }
    throw new Error(result.message || 'Không thể cập nhật nhân viên');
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

    const result: BackendResponse<any> = await response.json();
    if (!result.success) {
      throw new Error(result.message || 'Không thể xóa nhân viên');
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
      if (response.status === 401) {
        clearToken();
        throw new Error('Phiên đăng nhập đã hết hạn');
      }
      throw new Error('Không thể tải danh sách khách hàng');
    }

    const result: BackendCustomersResponse = await response.json();
    return result.success && result.data ? result.data.data : [];
  },

  async create(customer: {
    name: string;
    email?: string;
    phone: string;
    address?: string;
    date_of_birth?: string;
    gender?: string;
    notes?: string;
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
    if (result.success && result.data) {
      return result.data;
    }
    throw new Error(result.message || 'Không thể tạo khách hàng');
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
    if (result.success && result.data) {
      return result.data;
    }
    throw new Error(result.message || 'Không thể cập nhật khách hàng');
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

    const result: BackendResponse<any> = await response.json();
    if (!result.success) {
      throw new Error(result.message || 'Không thể xóa khách hàng');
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
      if (response.status === 401) {
        clearToken();
        throw new Error('Phiên đăng nhập đã hết hạn');
      }
      throw new Error('Không thể tải danh sách đặt lịch');
    }

    const result: BackendBookingsResponse = await response.json();
    return result.success && result.data ? result.data.bookings : [];
  },

  async create(booking: {
    customer_id: number;
    service_id: number;
    staff_id: number;
    appointment_date: string;
    appointment_time: string;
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

    const result: BackendResponse<{ booking: Booking }> = await response.json();
    if (result.success && result.data) {
      return result.data.booking;
    }
    throw new Error(result.message || 'Không thể tạo đặt lịch');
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

    const result: BackendResponse<{ booking: Booking }> = await response.json();
    if (result.success && result.data) {
      return result.data.booking;
    }
    throw new Error(result.message || 'Không thể cập nhật đặt lịch');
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

    const result: BackendResponse<any> = await response.json();
    if (!result.success) {
      throw new Error(result.message || 'Không thể xóa đặt lịch');
    }
  },
};

// Dashboard API
export const dashboardAPI = {
  async getStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/stats/overview`, {
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const result: BackendResponse<any> = await response.json();
        return result.success && result.data ? result.data : null;
      }
    } catch (error) {
      console.warn('Dashboard stats not available, using mock data');
    }

    // Return mock data as fallback
    return {
      stats: {
        total_bookings: 0,
        pending_bookings: 0,
        confirmed_bookings: 0,
        completed_bookings: 0,
        cancelled_bookings: 0,
        today_bookings: 0,
        total_revenue: 0,
        average_booking_value: 0,
      },
      upcoming_bookings: [],
    };
  },
};

// Health check
export const healthAPI = {
  check: async () => {
    const response = await fetch(`${API_BASE_URL}/health`);
    return await response.json();
  },
};

// Backward compatibility
export const apiService = {
  auth: authAPI,
  customers: customersAPI,
  services: servicesAPI,
  staff: staffAPI,
  bookings: bookingsAPI,
  dashboard: dashboardAPI,
  health: healthAPI,
};

// Default export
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