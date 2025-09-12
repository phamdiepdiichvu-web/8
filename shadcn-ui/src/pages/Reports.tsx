import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Calendar, 
  Star,
  Download,
  Filter,
  BarChart3,
  PieChart,
  LineChart,
  Activity,
  Target,
  Award
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

export default function Reports() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dateRange, setDateRange] = useState('30');
  const [reportType, setReportType] = useState('overview');

  // Mock data for charts and reports
  const revenueData = [
    { month: 'T1', revenue: 45000000, bookings: 234 },
    { month: 'T2', revenue: 52000000, bookings: 267 },
    { month: 'T3', revenue: 48000000, bookings: 245 },
    { month: 'T4', revenue: 61000000, bookings: 298 },
    { month: 'T5', revenue: 58000000, bookings: 287 },
    { month: 'T6', revenue: 67000000, bookings: 324 }
  ];

  const topServices = [
    { name: 'Cắt Tóc Nam', revenue: 15600000, bookings: 156, growth: 12.5 },
    { name: 'Nhuộm Tóc', revenue: 13400000, bookings: 89, growth: 8.3 },
    { name: 'Gội Massage', revenue: 8900000, bookings: 134, growth: 15.7 },
    { name: 'Tạo Kiểu', revenue: 7200000, bookings: 67, growth: -2.1 }
  ];

  const staffPerformance = [
    { name: 'Thợ Minh', bookings: 89, revenue: 12400000, rating: 4.9, growth: 18.2 },
    { name: 'Thợ Lan', bookings: 76, revenue: 11200000, rating: 4.8, growth: 15.6 },
    { name: 'Thợ Hùng', bookings: 65, revenue: 9800000, rating: 4.7, growth: 12.3 },
    { name: 'Thợ Mai', bookings: 58, revenue: 8900000, rating: 4.6, growth: 9.8 }
  ];

  const customerMetrics = {
    newCustomers: 147,
    returningCustomers: 892,
    customerRetention: 78.5,
    averageSpending: 285000,
    lifetimeValue: 2150000
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 flex">
      {/* Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Header 
          title="Báo Cáo & Phân Tích" 
          subtitle="Thống kê doanh thu và hiệu suất kinh doanh"
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Controls */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-48 glass-effect text-white border-white/20 focus:border-amber-400">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-effect-strong border-white/20">
                  <SelectItem value="7" className="text-white hover:bg-white/10">7 ngày qua</SelectItem>
                  <SelectItem value="30" className="text-white hover:bg-white/10">30 ngày qua</SelectItem>
                  <SelectItem value="90" className="text-white hover:bg-white/10">3 tháng qua</SelectItem>
                  <SelectItem value="365" className="text-white hover:bg-white/10">1 năm qua</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" className="glass-effect text-white border-white/20 hover:bg-white/10">
                <Filter className="w-4 h-4 mr-2" />
                Lọc
              </Button>
            </div>

            <Button className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
              <Download className="w-4 h-4 mr-2" />
              Xuất Báo Cáo
            </Button>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="glass-effect border-white/20 p-1">
              <TabsTrigger value="overview" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <BarChart3 className="w-4 h-4 mr-2" />
                Tổng Quan
              </TabsTrigger>
              <TabsTrigger value="revenue" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <DollarSign className="w-4 h-4 mr-2" />
                Doanh Thu
              </TabsTrigger>
              <TabsTrigger value="services" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <PieChart className="w-4 h-4 mr-2" />
                Dịch Vụ
              </TabsTrigger>
              <TabsTrigger value="staff" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <Users className="w-4 h-4 mr-2" />
                Nhân Viên
              </TabsTrigger>
              <TabsTrigger value="customers" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <Target className="w-4 h-4 mr-2" />
                Khách Hàng
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="glass-effect-strong border-white/20 hover-lift">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white/60 text-sm">Doanh Thu Tháng</p>
                        <p className="text-2xl font-bold text-white">67M VND</p>
                        <div className="flex items-center text-green-400 text-sm mt-1">
                          <TrendingUp className="w-4 h-4 mr-1" />
                          +15.3%
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                        <DollarSign className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect-strong border-white/20 hover-lift">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white/60 text-sm">Lượt Đặt Lịch</p>
                        <p className="text-2xl font-bold text-white">324</p>
                        <div className="flex items-center text-blue-400 text-sm mt-1">
                          <TrendingUp className="w-4 h-4 mr-1" />
                          +8.7%
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect-strong border-white/20 hover-lift">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white/60 text-sm">Khách Hàng Mới</p>
                        <p className="text-2xl font-bold text-white">147</p>
                        <div className="flex items-center text-amber-400 text-sm mt-1">
                          <TrendingUp className="w-4 h-4 mr-1" />
                          +23.1%
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect-strong border-white/20 hover-lift">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white/60 text-sm">Đánh Giá TB</p>
                        <p className="text-2xl font-bold text-white">4.8/5</p>
                        <div className="flex items-center text-purple-400 text-sm mt-1">
                          <TrendingUp className="w-4 h-4 mr-1" />
                          +0.2
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                        <Star className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue Chart */}
              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <LineChart className="w-5 h-5 mr-2 text-amber-400" />
                    Biểu Đồ Doanh Thu 6 Tháng
                  </CardTitle>
                  <CardDescription className="text-white/60">
                    Theo dõi xu hướng doanh thu và lượt đặt lịch
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80 flex items-end justify-between space-x-4 p-4">
                    {revenueData.map((data, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        <div className="w-full bg-gradient-to-t from-amber-500 to-yellow-400 rounded-t-lg hover:from-amber-400 hover:to-yellow-300 transition-colors group relative" 
                             style={{ height: `${(data.revenue / 70000000) * 100}%`, minHeight: '20px' }}>
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            {formatCurrency(data.revenue)}
                          </div>
                        </div>
                        <div className="mt-2 text-center">
                          <p className="text-white text-sm font-medium">{data.month}</p>
                          <p className="text-white/60 text-xs">{data.bookings} lịch</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Revenue Tab */}
            <TabsContent value="revenue" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass-effect-strong border-white/20">
                  <CardHeader>
                    <CardTitle className="text-white">Chi Tiết Doanh Thu</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-white/80">Doanh thu tháng này:</span>
                      <span className="text-white font-semibold">{formatCurrency(67000000)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/80">Doanh thu tháng trước:</span>
                      <span className="text-white/60">{formatCurrency(58000000)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/80">Tăng trưởng:</span>
                      <span className="text-green-400 font-semibold">+15.5%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/80">Doanh thu trung bình/ngày:</span>
                      <span className="text-white font-semibold">{formatCurrency(2233333)}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect-strong border-white/20">
                  <CardHeader>
                    <CardTitle className="text-white">Mục Tiêu Doanh Thu</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-white/80">Mục tiêu tháng:</span>
                        <span className="text-white">{formatCurrency(70000000)}</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-3">
                        <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-3 rounded-full" style={{width: '95.7%'}}></div>
                      </div>
                      <p className="text-green-400 text-sm">95.7% hoàn thành</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services" className="space-y-6">
              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Hiệu Suất Dịch Vụ</CardTitle>
                  <CardDescription className="text-white/60">
                    Thống kê doanh thu và lượt đặt theo từng dịch vụ
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {topServices.map((service, index) => (
                      <div key={index} className="flex items-center justify-between p-4 glass-effect rounded-lg hover:bg-white/5 transition-colors">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center text-white font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="text-white font-medium">{service.name}</p>
                            <p className="text-white/60 text-sm">{service.bookings} lượt đặt</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-semibold">{formatCurrency(service.revenue)}</p>
                          <div className={`flex items-center text-sm ${service.growth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {service.growth >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                            {Math.abs(service.growth)}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Staff Tab */}
            <TabsContent value="staff" className="space-y-6">
              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Hiệu Suất Nhân Viên</CardTitle>
                  <CardDescription className="text-white/60">
                    Đánh giá hiệu suất làm việc của từng nhân viên
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {staffPerformance.map((staff, index) => (
                      <div key={index} className="flex items-center justify-between p-4 glass-effect rounded-lg hover:bg-white/5 transition-colors">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-400 to-cyan-500 flex items-center justify-center text-white font-bold">
                            {staff.name.charAt(staff.name.length - 1)}
                          </div>
                          <div>
                            <p className="text-white font-medium">{staff.name}</p>
                            <div className="flex items-center space-x-4 text-sm text-white/60">
                              <span>{staff.bookings} lịch</span>
                              <div className="flex items-center">
                                <Star className="w-4 h-4 text-yellow-400 mr-1" />
                                {staff.rating}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-semibold">{formatCurrency(staff.revenue)}</p>
                          <div className="flex items-center text-green-400 text-sm">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            +{staff.growth}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Customers Tab */}
            <TabsContent value="customers" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="glass-effect-strong border-white/20">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-4">
                        <Users className="w-8 h-8 text-white" />
                      </div>
                      <p className="text-2xl font-bold text-white">{customerMetrics.newCustomers}</p>
                      <p className="text-white/60 text-sm">Khách hàng mới</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect-strong border-white/20">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center mx-auto mb-4">
                        <Activity className="w-8 h-8 text-white" />
                      </div>
                      <p className="text-2xl font-bold text-white">{customerMetrics.returningCustomers}</p>
                      <p className="text-white/60 text-sm">Khách hàng quay lại</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect-strong border-white/20">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
                        <Award className="w-8 h-8 text-white" />
                      </div>
                      <p className="text-2xl font-bold text-white">{customerMetrics.customerRetention}%</p>
                      <p className="text-white/60 text-sm">Tỷ lệ giữ chân</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Phân Tích Khách Hàng</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-white/80 mb-2">Chi tiêu trung bình:</p>
                      <p className="text-2xl font-bold text-amber-300">{formatCurrency(customerMetrics.averageSpending)}</p>
                    </div>
                    <div>
                      <p className="text-white/80 mb-2">Giá trị trọn đời:</p>
                      <p className="text-2xl font-bold text-green-400">{formatCurrency(customerMetrics.lifetimeValue)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}