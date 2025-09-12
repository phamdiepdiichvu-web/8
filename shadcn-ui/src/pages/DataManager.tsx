import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Edit, 
  Trash2, 
  Eye,
  Users,
  Calendar,
  Scissors,
  Star,
  Phone,
  Mail
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

export default function DataManager() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('customers');

  const customers = [
    {
      id: 1,
      name: 'Nguyễn Văn A',
      email: 'nguyenvana@email.com',
      phone: '0123456789',
      visits: 15,
      totalSpent: '2.3M',
      lastVisit: '2024-01-15',
      rating: 5,
      status: 'VIP'
    },
    {
      id: 2,
      name: 'Trần Thị B',
      email: 'tranthib@email.com',
      phone: '0987654321',
      visits: 8,
      totalSpent: '1.2M',
      lastVisit: '2024-01-12',
      rating: 4.5,
      status: 'Regular'
    },
    {
      id: 3,
      name: 'Lê Văn C',
      email: 'levanc@email.com',
      phone: '0369852147',
      visits: 3,
      totalSpent: '450K',
      lastVisit: '2024-01-10',
      rating: 4,
      status: 'New'
    }
  ];

  const bookings = [
    {
      id: 1,
      customer: 'Nguyễn Văn A',
      service: 'Cắt Tóc + Gội',
      date: '2024-01-16',
      time: '09:30',
      staff: 'Thợ Minh',
      price: '200K',
      status: 'confirmed'
    },
    {
      id: 2,
      customer: 'Trần Thị B',
      service: 'Nhuộm Tóc',
      date: '2024-01-16',
      time: '14:00',
      staff: 'Thợ Lan',
      price: '500K',
      status: 'completed'
    },
    {
      id: 3,
      customer: 'Lê Văn C',
      service: 'Tạo Kiểu',
      date: '2024-01-17',
      time: '10:15',
      staff: 'Thợ Hùng',
      price: '300K',
      status: 'pending'
    }
  ];

  const services = [
    {
      id: 1,
      name: 'Cắt Tóc Nam',
      price: '150K',
      duration: '30 phút',
      category: 'Cắt Tóc',
      popularity: 95,
      status: 'active'
    },
    {
      id: 2,
      name: 'Gội Đầu Massage',
      price: '80K',
      duration: '20 phút',
      category: 'Chăm Sóc',
      popularity: 87,
      status: 'active'
    },
    {
      id: 3,
      name: 'Nhuộm Tóc',
      price: '300K',
      duration: '90 phút',
      category: 'Tạo Kiểu',
      popularity: 73,
      status: 'active'
    }
  ];

  const tabs = [
    { id: 'customers', label: 'Khách Hàng', icon: Users, count: customers.length },
    { id: 'bookings', label: 'Đặt Lịch', icon: Calendar, count: bookings.length },
    { id: 'services', label: 'Dịch Vụ', icon: Scissors, count: services.length }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VIP': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Regular': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'New': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'confirmed': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'completed': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'pending': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'active': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-400'}`}
      />
    ));
  };

  const renderCustomersTable = () => (
    <Table>
      <TableHeader>
        <TableRow className="border-white/20 hover:bg-white/5">
          <TableHead className="text-white/80">Khách Hàng</TableHead>
          <TableHead className="text-white/80">Liên Hệ</TableHead>
          <TableHead className="text-white/80">Lượt Đến</TableHead>
          <TableHead className="text-white/80">Tổng Chi</TableHead>
          <TableHead className="text-white/80">Đánh Giá</TableHead>
          <TableHead className="text-white/80">Trạng Thái</TableHead>
          <TableHead className="text-white/80">Thao Tác</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((customer) => (
          <TableRow key={customer.id} className="border-white/10 hover:bg-white/5">
            <TableCell>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center">
                  <span className="text-white font-semibold">{customer.name.charAt(0)}</span>
                </div>
                <div>
                  <p className="text-white font-medium">{customer.name}</p>
                  <p className="text-white/60 text-sm">Lần cuối: {customer.lastVisit}</p>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <div className="space-y-1">
                <div className="flex items-center text-white/80 text-sm">
                  <Mail className="w-4 h-4 mr-2" />
                  {customer.email}
                </div>
                <div className="flex items-center text-white/80 text-sm">
                  <Phone className="w-4 h-4 mr-2" />
                  {customer.phone}
                </div>
              </div>
            </TableCell>
            <TableCell className="text-white">{customer.visits}</TableCell>
            <TableCell className="text-amber-300 font-semibold">{customer.totalSpent}</TableCell>
            <TableCell>
              <div className="flex items-center space-x-1">
                {renderStars(customer.rating)}
                <span className="text-white/60 text-sm ml-2">{customer.rating}</span>
              </div>
            </TableCell>
            <TableCell>
              <Badge className={getStatusColor(customer.status)}>
                {customer.status}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-blue-300 hover:bg-blue-500/10">
                  <Eye className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-amber-300 hover:bg-amber-500/10">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-red-300 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  const renderBookingsTable = () => (
    <Table>
      <TableHeader>
        <TableRow className="border-white/20 hover:bg-white/5">
          <TableHead className="text-white/80">Khách Hàng</TableHead>
          <TableHead className="text-white/80">Dịch Vụ</TableHead>
          <TableHead className="text-white/80">Thời Gian</TableHead>
          <TableHead className="text-white/80">Nhân Viên</TableHead>
          <TableHead className="text-white/80">Giá</TableHead>
          <TableHead className="text-white/80">Trạng Thái</TableHead>
          <TableHead className="text-white/80">Thao Tác</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bookings.map((booking) => (
          <TableRow key={booking.id} className="border-white/10 hover:bg-white/5">
            <TableCell className="text-white">{booking.customer}</TableCell>
            <TableCell className="text-white">{booking.service}</TableCell>
            <TableCell>
              <div className="text-white">
                <p>{booking.date}</p>
                <p className="text-white/60 text-sm">{booking.time}</p>
              </div>
            </TableCell>
            <TableCell className="text-white">{booking.staff}</TableCell>
            <TableCell className="text-amber-300 font-semibold">{booking.price}</TableCell>
            <TableCell>
              <Badge className={getStatusColor(booking.status)}>
                {booking.status === 'confirmed' ? 'Đã xác nhận' : 
                 booking.status === 'completed' ? 'Hoàn thành' : 'Chờ xử lý'}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-blue-300 hover:bg-blue-500/10">
                  <Eye className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-amber-300 hover:bg-amber-500/10">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-red-300 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  const renderServicesTable = () => (
    <Table>
      <TableHeader>
        <TableRow className="border-white/20 hover:bg-white/5">
          <TableHead className="text-white/80">Dịch Vụ</TableHead>
          <TableHead className="text-white/80">Giá</TableHead>
          <TableHead className="text-white/80">Thời Gian</TableHead>
          <TableHead className="text-white/80">Danh Mục</TableHead>
          <TableHead className="text-white/80">Độ Phổ Biến</TableHead>
          <TableHead className="text-white/80">Trạng Thái</TableHead>
          <TableHead className="text-white/80">Thao Tác</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {services.map((service) => (
          <TableRow key={service.id} className="border-white/10 hover:bg-white/5">
            <TableCell className="text-white font-medium">{service.name}</TableCell>
            <TableCell className="text-amber-300 font-semibold">{service.price}</TableCell>
            <TableCell className="text-white">{service.duration}</TableCell>
            <TableCell className="text-white">{service.category}</TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                <div className="w-16 bg-white/10 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-amber-400 to-yellow-500 h-2 rounded-full transition-all duration-500" 
                    style={{width: `${service.popularity}%`}}
                  ></div>
                </div>
                <span className="text-white/60 text-sm">{service.popularity}%</span>
              </div>
            </TableCell>
            <TableCell>
              <Badge className={getStatusColor(service.status)}>
                Hoạt động
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-blue-300 hover:bg-blue-500/10">
                  <Eye className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-amber-300 hover:bg-amber-500/10">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white/60 hover:text-red-300 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 flex">
      {/* Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Header 
          title="Quản Lý Dữ Liệu" 
          subtitle="Quản lý khách hàng, đặt lịch và dịch vụ"
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Tabs */}
          <div className="flex items-center space-x-1 mb-6 glass-effect rounded-lg p-1 w-fit">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border border-amber-500/30'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  <Badge className="bg-white/10 text-white/80 text-xs">
                    {tab.count}
                  </Badge>
                </button>
              );
            })}
          </div>

          {/* Actions Bar */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40 w-4 h-4" />
                <Input
                  placeholder={`Tìm kiếm ${activeTab === 'customers' ? 'khách hàng' : activeTab === 'bookings' ? 'đặt lịch' : 'dịch vụ'}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-80 glass-effect border-white/20 text-white placeholder:text-white/40 focus:border-amber-400"
                />
              </div>
              <Button variant="outline" className="glass-effect text-white border-white/20 hover:bg-white/10">
                <Filter className="w-4 h-4 mr-2" />
                Lọc
              </Button>
            </div>

            <div className="flex items-center space-x-3">
              <Button variant="outline" className="glass-effect text-white border-white/20 hover:bg-white/10">
                <Download className="w-4 h-4 mr-2" />
                Xuất Excel
              </Button>
              <Button className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                <Plus className="w-4 h-4 mr-2" />
                Thêm Mới
              </Button>
            </div>
          </div>

          {/* Data Table */}
          <Card className="glass-effect-strong border-white/20">
            <CardHeader>
              <CardTitle className="text-white">
                {activeTab === 'customers' ? 'Danh Sách Khách Hàng' : 
                 activeTab === 'bookings' ? 'Danh Sách Đặt Lịch' : 'Danh Sách Dịch Vụ'}
              </CardTitle>
              <CardDescription className="text-white/60">
                {activeTab === 'customers' ? 'Quản lý thông tin và lịch sử khách hàng' : 
                 activeTab === 'bookings' ? 'Theo dõi và quản lý các lịch đặt' : 'Quản lý dịch vụ và giá cả'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-white/10 overflow-hidden">
                {activeTab === 'customers' && renderCustomersTable()}
                {activeTab === 'bookings' && renderBookingsTable()}
                {activeTab === 'services' && renderServicesTable()}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}