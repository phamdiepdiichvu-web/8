import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  DollarSign, 
  Calendar, 
  Star, 
  TrendingUp, 
  TrendingDown,
  Clock,
  Scissors,
  Eye,
  ArrowUpRight,
  Activity,
  BarChart3
} from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

export default function Dashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const stats = [
    {
      title: 'Khách Hàng Hôm Nay',
      value: '47',
      change: '+23.5%',
      trend: 'up',
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      description: 'So với hôm qua'
    },
    {
      title: 'Doanh Thu Tháng',
      value: '8.9M VND',
      change: '+18.2%',
      trend: 'up',
      icon: DollarSign,
      color: 'from-green-500 to-emerald-500',
      description: 'So với tháng trước'
    },
    {
      title: 'Lịch Đặt Hôm Nay',
      value: '32',
      change: '-5.1%',
      trend: 'down',
      icon: Calendar,
      color: 'from-amber-500 to-yellow-500',
      description: 'So với hôm qua'
    },
    {
      title: 'Đánh Giá Trung Bình',
      value: '4.9/5',
      change: '+0.2',
      trend: 'up',
      icon: Star,
      color: 'from-purple-500 to-pink-500',
      description: 'Từ 234 đánh giá'
    }
  ];

  const recentBookings = [
    { id: 1, customer: 'Nguyễn Văn A', service: 'Cắt Tóc + Gội', time: '09:30', status: 'completed' },
    { id: 2, customer: 'Trần Thị B', service: 'Nhuộm Tóc', time: '10:15', status: 'in-progress' },
    { id: 3, customer: 'Lê Văn C', service: 'Tạo Kiểu', time: '11:00', status: 'waiting' },
    { id: 4, customer: 'Phạm Thị D', service: 'Cắt Tóc Nam', time: '11:30', status: 'confirmed' }
  ];

  const topServices = [
    { name: 'Cắt Tóc Nam', bookings: 156, revenue: '2.3M', progress: 85 },
    { name: 'Gội Đầu Massage', bookings: 134, revenue: '1.8M', progress: 72 },
    { name: 'Nhuộm Tóc', bookings: 89, revenue: '2.7M', progress: 68 },
    { name: 'Tạo Kiểu', bookings: 67, revenue: '1.2M', progress: 45 }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'in-progress': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'waiting': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'confirmed': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Hoàn thành';
      case 'in-progress': return 'Đang thực hiện';
      case 'waiting': return 'Đang chờ';
      case 'confirmed': return 'Đã xác nhận';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 flex">
      {/* Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Header 
          title="Bảng Điều Khiển" 
          subtitle={`Hôm nay, ${currentTime.toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="glass-effect-strong border-white/20 hover-lift group cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className={`flex items-center text-sm ${stat.trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
                        {stat.trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                        {stat.change}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-2xl font-bold text-white group-hover:text-amber-300 transition-colors">
                        {stat.value}
                      </h3>
                      <p className="text-white/60 text-sm">{stat.title}</p>
                      <p className="text-white/40 text-xs">{stat.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Recent Bookings */}
            <Card className="lg:col-span-2 glass-effect-strong border-white/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white flex items-center">
                      <Calendar className="w-5 h-5 mr-2 text-amber-400" />
                      Lịch Đặt Gần Đây
                    </CardTitle>
                    <CardDescription className="text-white/60">
                      Theo dõi trạng thái các lịch đặt hôm nay
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" className="glass-effect text-white border-white/20 hover:bg-white/10">
                    <Eye className="w-4 h-4 mr-2" />
                    Xem Tất Cả
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-4 glass-effect rounded-lg hover:bg-white/10 transition-colors group">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center">
                        <Scissors className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-medium group-hover:text-amber-300 transition-colors">
                          {booking.customer}
                        </p>
                        <p className="text-white/60 text-sm">{booking.service}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-white/80 text-sm flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {booking.time}
                        </p>
                      </div>
                      <Badge className={getStatusColor(booking.status)}>
                        {getStatusText(booking.status)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Top Services */}
            <Card className="glass-effect-strong border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-amber-400" />
                  Dịch Vụ Phổ Biến
                </CardTitle>
                <CardDescription className="text-white/60">
                  Thống kê theo tháng
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {topServices.map((service, index) => (
                  <div key={index} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-medium">{service.name}</p>
                        <p className="text-white/60 text-sm">{service.bookings} lượt đặt</p>
                      </div>
                      <div className="text-right">
                        <p className="text-amber-300 font-semibold">{service.revenue}</p>
                        <p className="text-white/60 text-sm">VND</p>
                      </div>
                    </div>
                    <Progress value={service.progress} className="h-2 bg-white/10">
                      <div className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full transition-all duration-500" />
                    </Progress>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Real-time Activity */}
          <Card className="glass-effect-strong border-white/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-amber-400 animate-pulse" />
                    Hoạt Động Thời Gian Thực
                  </CardTitle>
                  <CardDescription className="text-white/60">
                    Cập nhật mỗi giây • {currentTime.toLocaleTimeString('vi-VN')}
                  </CardDescription>
                </div>
                <Badge className="bg-green-500/20 text-green-300 border-green-500/30 animate-pulse">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-ping"></div>
                  Trực Tuyến
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-effect rounded-lg p-4 text-center hover-lift group">
                  <div className="text-3xl font-bold text-white group-hover:text-green-400 transition-colors mb-2">
                    85%
                  </div>
                  <p className="text-white/60 text-sm">Tỷ Lệ Đặt Lịch Thành Công</p>
                  <div className="w-full bg-white/10 rounded-full h-2 mt-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full animate-pulse" style={{width: '85%'}}></div>
                  </div>
                </div>

                <div className="glass-effect rounded-lg p-4 text-center hover-lift group">
                  <div className="text-3xl font-bold text-white group-hover:text-blue-400 transition-colors mb-2">
                    12 phút
                  </div>
                  <p className="text-white/60 text-sm">Thời Gian Chờ Trung Bình</p>
                  <div className="flex justify-center mt-3">
                    <Clock className="w-6 h-6 text-blue-400 animate-spin" style={{animationDuration: '3s'}} />
                  </div>
                </div>

                <div className="glass-effect rounded-lg p-4 text-center hover-lift group">
                  <div className="text-3xl font-bold text-white group-hover:text-amber-400 transition-colors mb-2">
                    5
                  </div>
                  <p className="text-white/60 text-sm">Khách Hàng Đang Chờ</p>
                  <div className="flex justify-center space-x-1 mt-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{animationDelay: `${i * 0.1}s`}}></div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}