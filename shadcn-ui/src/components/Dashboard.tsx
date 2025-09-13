import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  Scissors, 
  UserCheck,
  CalendarDays,
  TrendingUp,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import apiClient from '@/lib/api';

// Types from backend
interface Service {
  id: number;
  name: string;
  description?: string;
  price: number;
  duration: number;
  category: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Staff {
  id: number;
  name: string;
  email: string;
  phone?: string;
  position: string;
  salary?: number;
  hire_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  total_visits: number;
  total_spent: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Booking {
  id: number;
  customer_id: number;
  service_id: number;
  staff_id: number;
  appointment_date: string;
  appointment_time: string;
  status: string;
  total_amount: number;
  payment_status: string;
  customer_name?: string;
  service_name?: string;
  staff_name?: string;
  created_at: string;
  updated_at: string;
}

const Dashboard: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all data from backend APIs using apiClient
      const [servicesRes, staffRes, customersRes, bookingsRes, statsRes] = await Promise.all([
        apiClient.getServices(),
        apiClient.getStaff(),
        apiClient.getCustomers(1, 100),
        apiClient.getBookings(1, 100),
        apiClient.getDashboardStats()
      ]);

      if (servicesRes.success) setServices(servicesRes.data);
      if (staffRes.success) setStaff(staffRes.data);
      if (customersRes.success) setCustomers(customersRes.data.data);
      if (bookingsRes.success) setBookings(bookingsRes.data.bookings);
      if (statsRes.success) setDashboardStats(statsRes.data);

    } catch (err) {
      setError('Không thể tải dữ liệu từ server');
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateService = async () => {
    try {
      const newService = {
        name: 'Dịch vụ mới',
        description: 'Mô tả dịch vụ mới',
        price: 100000,
        duration: 30,
        category: 'Hair'
      };

      const response = await apiClient.createService(newService);
      if (response.success) {
        setServices([...services, response.data]);
      }
    } catch (err) {
      console.error('Create service error:', err);
    }
  };

  const handleCreateStaff = async () => {
    try {
      const newStaff = {
        name: 'Nhân viên mới',
        email: `nhanvien${Date.now()}@luxber.com`,
        phone: '0900000000',
        position: 'Stylist'
      };

      const response = await apiClient.createStaff(newStaff);
      if (response.success) {
        setStaff([...staff, response.data]);
      }
    } catch (err) {
      console.error('Create staff error:', err);
    }
  };

  const handleCreateCustomer = async () => {
    try {
      const newCustomer = {
        name: 'Khách hàng mới',
        email: `khachhang${Date.now()}@email.com`,
        phone: '0900000000',
        address: 'Địa chỉ khách hàng'
      };

      const response = await apiClient.createCustomer(newCustomer);
      if (response.success) {
        setCustomers([...customers, response.data]);
      }
    } catch (err) {
      console.error('Create customer error:', err);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Đang tải dữ liệu...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">{error}</div>
        <Button onClick={loadAllData} className="ml-4">
          Thử lại
        </Button>
      </div>
    );
  }

  // Calculate stats from real data
  const totalCustomers = customers.length;
  const totalBookings = bookings.length;
  const totalRevenue = bookings.reduce((sum, booking) => sum + booking.total_amount, 0);
  const totalServices = services.length;
  const totalStaff = staff.length;
  const todayBookings = bookings.filter(booking => 
    new Date(booking.appointment_date).toDateString() === new Date().toDateString()
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Tổng quan hoạt động salon</p>
        </div>
        <Button onClick={loadAllData} variant="outline">
          Làm mới dữ liệu
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng khách hàng</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
            <p className="text-xs text-muted-foreground">Khách hàng đang hoạt động</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lịch hẹn hôm nay</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayBookings}</div>
            <p className="text-xs text-muted-foreground">Tổng: {totalBookings} lịch hẹn</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Doanh thu</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">Tổng doanh thu</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nhân viên</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStaff}</div>
            <p className="text-xs text-muted-foreground">{totalServices} dịch vụ</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="services" className="space-y-4">
        <TabsList>
          <TabsTrigger value="services">Dịch vụ</TabsTrigger>
          <TabsTrigger value="staff">Nhân viên</TabsTrigger>
          <TabsTrigger value="customers">Khách hàng</TabsTrigger>
          <TabsTrigger value="bookings">Lịch hẹn</TabsTrigger>
        </TabsList>

        {/* Services Tab */}
        <TabsContent value="services" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Dịch vụ ({services.length})</h2>
            <Button onClick={handleCreateService}>
              <Plus className="h-4 w-4 mr-2" />
              Thêm dịch vụ
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Card key={service.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{service.name}</CardTitle>
                      <CardDescription>{service.description}</CardDescription>
                    </div>
                    <Badge variant={service.is_active ? "default" : "secondary"}>
                      {service.is_active ? "Hoạt động" : "Tạm dừng"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Giá:</span>
                      <span className="font-semibold">{formatCurrency(service.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thời gian:</span>
                      <span>{service.duration} phút</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Danh mục:</span>
                      <Badge variant="outline">{service.category}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Staff Tab */}
        <TabsContent value="staff" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Nhân viên ({staff.length})</h2>
            <Button onClick={handleCreateStaff}>
              <Plus className="h-4 w-4 mr-2" />
              Thêm nhân viên
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {staff.map((member) => (
              <Card key={member.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{member.name}</CardTitle>
                      <CardDescription>{member.position}</CardDescription>
                    </div>
                    <Badge variant={member.is_active ? "default" : "secondary"}>
                      {member.is_active ? "Hoạt động" : "Tạm nghỉ"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Email:</span>
                      <span className="text-sm">{member.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Điện thoại:</span>
                      <span>{member.phone}</span>
                    </div>
                    {member.hire_date && (
                      <div className="flex justify-between">
                        <span>Ngày vào làm:</span>
                        <span>{formatDate(member.hire_date)}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Customers Tab */}
        <TabsContent value="customers" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Khách hàng ({customers.length})</h2>
            <Button onClick={handleCreateCustomer}>
              <Plus className="h-4 w-4 mr-2" />
              Thêm khách hàng
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {customers.map((customer) => (
              <Card key={customer.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{customer.name}</CardTitle>
                      <CardDescription>{customer.email}</CardDescription>
                    </div>
                    <Badge variant={customer.status === 'active' ? "default" : "secondary"}>
                      {customer.status === 'active' ? "Hoạt động" : "Không hoạt động"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Điện thoại:</span>
                      <span>{customer.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Lượt thăm:</span>
                      <span>{customer.total_visits}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tổng chi tiêu:</span>
                      <span className="font-semibold">{formatCurrency(customer.total_spent)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Bookings Tab */}
        <TabsContent value="bookings" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Lịch hẹn ({bookings.length})</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Tạo lịch hẹn
            </Button>
          </div>
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4" />
                        <span className="font-semibold">
                          {formatDate(booking.appointment_date)} - {formatTime(booking.appointment_time)}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Khách hàng: </span>
                        <span>{booking.customer_name || `ID: ${booking.customer_id}`}</span>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Dịch vụ: </span>
                        <span>{booking.service_name || `ID: ${booking.service_id}`}</span>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Nhân viên: </span>
                        <span>{booking.staff_name || `ID: ${booking.staff_id}`}</span>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <div className="font-semibold">{formatCurrency(booking.total_amount)}</div>
                      <div className="flex gap-2">
                        <Badge variant={booking.status === 'confirmed' ? "default" : "secondary"}>
                          {booking.status}
                        </Badge>
                        <Badge variant={booking.payment_status === 'paid' ? "default" : "destructive"}>
                          {booking.payment_status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;