import { tokenManager } from './auth';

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
export interface ServicesResponse {
  success: boolean;
  data: Service[];
  pagination: {
    page: number;
    limit: number;
    pages: number | null;
  };
}

export interface StaffResponse {
  success: boolean;
  data: Staff[];
  pagination: {
    page: number;
    limit: number;
    pages: number | null;
  };
}

export interface CustomersResponse {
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

export interface BookingsResponse {
  success: boolean;
  data: {
    bookings: Booking[];
    pagination: {
      current_page: number;
      per_page: number;
      total_pages: number | null;
      has_next: boolean;
      has_prev: boolean;
    };
  };
}

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = tokenManager.getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Auth API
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
    if (data.data?.token) {
      tokenManager.setToken(data.data.token);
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
    if (data.data?.token) {
      tokenManager.setToken(data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
    }
    
    return data;
  },

  logout() {
    tokenManager.clearToken();
    localStorage.removeItem('user');
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated(): boolean {
    return !!tokenManager.getToken();
  }
};

// Services API
export const servicesAPI = {
  async getAll(page = 1, limit = 50): Promise<Service[]> {
    const response = await fetch(`${API_BASE_URL}/services?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách dịch vụ');
    }

    const result: ServicesResponse = await response.json();
    return result.data || [];
  },

  async create(service: Omit<Service, 'id' | 'created_at' | 'is_active'>): Promise<Service> {
    const response = await fetch(`${API_BASE_URL}/services`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...service,
        is_active: true
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo dịch vụ');
    }

    const result = await response.json();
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

    const result = await response.json();
    return result.data;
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
  async getAll(page = 1, limit = 50): Promise<Staff[]> {
    const response = await fetch(`${API_BASE_URL}/staff?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách nhân viên');
    }

    const result: StaffResponse = await response.json();
    return result.data || [];
  },

  async create(staff: Omit<Staff, 'id' | 'created_at' | 'is_active'>): Promise<Staff> {
    const response = await fetch(`${API_BASE_URL}/staff`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        ...staff,
        is_active: true
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Không thể tạo nhân viên');
    }

    const result = await response.json();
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

    const result = await response.json();
    return result.data;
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

// Customers API
export const customersAPI = {
  async getAll(page = 1, limit = 50): Promise<Customer[]> {
    const response = await fetch(`${API_BASE_URL}/customers?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách khách hàng');
    }

    const result: CustomersResponse = await response.json();
    return result.data?.data || [];
  },

  async create(customer: Omit<Customer, 'id' | 'created_at'>): Promise<Customer> {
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

    const result = await response.json();
    return result.data;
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

// Bookings API
export const bookingsAPI = {
  async getAll(page = 1, limit = 50): Promise<Booking[]> {
    const response = await fetch(`${API_BASE_URL}/bookings?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Không thể tải danh sách đặt lịch');
    }

    const result: BookingsResponse = await response.json();
    return result.data?.bookings || [];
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

    const result = await response.json();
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

    const result = await response.json();
    return result.data;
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

// Health check
export const healthAPI = {
  check: async () => {
    return await fetch(`${API_BASE_URL}/health`).then(res => res.json());
  },
};

// Export all APIs for compatibility
export default {
  auth: authAPI,
  services: servicesAPI,
  staff: staffAPI,
  customers: customersAPI,
  bookings: bookingsAPI,
  health: healthAPI,
};