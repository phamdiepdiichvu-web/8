import { tokenManager } from './auth';

const API_BASE_URL = 'http://localhost:5000/api';

// API client with authentication
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = tokenManager.getToken();
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Authentication
  async login(email: string, password: string) {
    return this.request<{
      success: boolean;
      message: string;
      data: {
        token: string;
        user: {
          id: number;
          email: string;
          name: string;
          role: string;
        };
      };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    email: string;
    password: string;
    name: string;
    phone?: string;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      data: {
        token: string;
        user: {
          id: number;
          email: string;
          name: string;
          role: string;
        };
      };
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getProfile() {
    return this.request<{
      success: boolean;
      data: {
        id: number;
        email: string;
        name: string;
        role: string;
        phone?: string;
        created_at: string;
      };
    }>('/auth/profile');
  }

  // Services
  async getServices(params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.category) searchParams.append('category', params.category);

    const queryString = searchParams.toString();
    const endpoint = `/services${queryString ? `?${queryString}` : ''}`;

    return this.request<{
      success: boolean;
      data: Array<{
        id: number;
        name: string;
        price: number;
        duration: number;
        category: string;
        description: string;
        is_active: boolean;
        created_at: string;
      }>;
      pagination: {
        page: number;
        limit: number;
        pages: number | null;
      };
    }>(endpoint);
  }

  async createService(serviceData: {
    name: string;
    price: number;
    duration: number;
    category: string;
    description: string;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      data: {
        id: number;
        name: string;
        price: number;
        duration: number;
        category: string;
        description: string;
        is_active: boolean;
        created_at: string;
      };
    }>('/services', {
      method: 'POST',
      body: JSON.stringify(serviceData),
    });
  }

  async updateService(id: number, serviceData: Partial<{
    name: string;
    price: number;
    duration: number;
    category: string;
    description: string;
    is_active: boolean;
  }>) {
    return this.request<{
      success: boolean;
      message: string;
      data: {
        id: number;
        name: string;
        price: number;
        duration: number;
        category: string;
        description: string;
        is_active: boolean;
        created_at: string;
      };
    }>(`/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(serviceData),
    });
  }

  async deleteService(id: number) {
    return this.request<{
      success: boolean;
      message: string;
    }>(`/services/${id}`, {
      method: 'DELETE',
    });
  }

  // Staff
  async getStaff(params?: {
    page?: number;
    limit?: number;
    search?: string;
    position?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.position) searchParams.append('position', params.position);

    const queryString = searchParams.toString();
    const endpoint = `/staff${queryString ? `?${queryString}` : ''}`;

    return this.request<{
      success: boolean;
      data: Array<{
        id: number;
        name: string;
        email: string;
        phone: string;
        position: string;
        is_active: boolean;
        created_at: string;
      }>;
      pagination: {
        page: number;
        limit: number;
        pages: number | null;
      };
    }>(endpoint);
  }

  async createStaff(staffData: {
    name: string;
    email: string;
    phone: string;
    position: string;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      data: {
        id: number;
        name: string;
        email: string;
        phone: string;
        position: string;
        is_active: boolean;
        created_at: string;
      };
    }>('/staff', {
      method: 'POST',
      body: JSON.stringify(staffData),
    });
  }

  // Customers
  async getCustomers(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);

    const queryString = searchParams.toString();
    const endpoint = `/customers${queryString ? `?${queryString}` : ''}`;

    return this.request<{
      success: boolean;
      data: {
        data: Array<{
          id: number;
          name: string;
          email: string;
          phone: string;
          address: string;
          created_at: string;
        }>;
        pagination: {
          page: number;
          limit: number;
          totalPages: number | null;
        };
      };
    }>(endpoint);
  }

  async createCustomer(customerData: {
    name: string;
    email: string;
    phone: string;
    address: string;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      data: {
        id: number;
        name: string;
        email: string;
        phone: string;
        address: string;
        created_at: string;
      };
    }>('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  }

  // Bookings
  async getBookings(params?: {
    page?: number;
    limit?: number;
    status?: string;
    date?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.date) searchParams.append('date', params.date);

    const queryString = searchParams.toString();
    const endpoint = `/bookings${queryString ? `?${queryString}` : ''}`;

    return this.request<{
      success: boolean;
      data: {
        bookings: Array<{
          id: number;
          customer_id: number;
          service_id: number;
          staff_id: number;
          booking_date: string;
          booking_time: string;
          status: string;
          notes?: string;
          created_at: string;
        }>;
        pagination: {
          current_page: number;
          per_page: number;
          total_pages: number | null;
          has_next: boolean;
          has_prev: boolean;
        };
      };
    }>(endpoint);
  }

  async createBooking(bookingData: {
    customer_id: number;
    service_id: number;
    staff_id: number;
    booking_date: string;
    booking_time: string;
    notes?: string;
  }) {
    return this.request<{
      success: boolean;
      message: string;
      data: {
        id: number;
        customer_id: number;
        service_id: number;
        staff_id: number;
        booking_date: string;
        booking_time: string;
        status: string;
        notes?: string;
        created_at: string;
      };
    }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }
}

// Create and export API client instance
export const apiClient = new ApiClient(API_BASE_URL);

// Export individual API functions for backward compatibility
export const authAPI = {
  login: (email: string, password: string) => apiClient.login(email, password),
  register: (userData: any) => apiClient.register(userData),
  getProfile: () => apiClient.getProfile(),
};

export const servicesAPI = {
  getAll: (params?: any) => apiClient.getServices(params),
  create: (data: any) => apiClient.createService(data),
  update: (id: number, data: any) => apiClient.updateService(id, data),
  delete: (id: number) => apiClient.deleteService(id),
};

export const staffAPI = {
  getAll: (params?: any) => apiClient.getStaff(params),
  create: (data: any) => apiClient.createStaff(data),
};

export const customersAPI = {
  getAll: (params?: any) => apiClient.getCustomers(params),
  create: (data: any) => apiClient.createCustomer(data),
};

export const bookingsAPI = {
  getAll: (params?: any) => apiClient.getBookings(params),
  create: (data: any) => apiClient.createBooking(data),
};