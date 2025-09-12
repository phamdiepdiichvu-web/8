import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Edit, 
  Trash2, 
  Eye,
  Calendar,
  Clock,
  User,
  Scissors,
  MoreHorizontal,
  CalendarDays,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { apiService, Booking, CreateBookingRequest, PaginationParams } from '@/lib/api';

export default function Bookings() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [formData, setFormData] = useState<CreateBookingRequest>({
    customerId: 0,
    serviceId: 0,
    staffId: 0,
    appointmentDate: '',
    appointmentTime: '',
    notes: ''
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  const timeSlots = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'
  ];

  useEffect(() => {
    loadBookings();
  }, [pagination.page, searchQuery]);

  const loadBookings = async () => {
    setLoading(true);
    const params: PaginationParams = {
      page: pagination.page,
      limit: pagination.limit,
      search: searchQuery
    };

    const response = await apiService.getBookings(params);
    if (response.success && response.data) {
      setBookings(response.data.data);
      setPagination(prev => ({
        ...prev,
        total: response.data!.total,
        totalPages: response.data!.totalPages
      }));
    }
    setLoading(false);
  };

  const handleCreateBooking = async () => {
    const response = await apiService.createBooking(formData);
    if (response.success) {
      setIsCreateDialogOpen(false);
      resetForm();
      loadBookings();
    }
  };

  const handleEditBooking = async () => {
    if (!selectedBooking) return;
    
    const response = await apiService.updateBooking(selectedBooking.id, formData);
    if (response.success) {
      setIsEditDialogOpen(false);
      setSelectedBooking(null);
      resetForm();
      loadBookings();
    }
  };

  const handleDeleteBooking = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa lịch đặt này?')) {
      const response = await apiService.deleteBooking(id);
      if (response.success) {
        loadBookings();
      }
    }
  };

  const resetForm = () => {
    setFormData({
      customerId: 0,
      serviceId: 0,
      staffId: 0,
      appointmentDate: '',
      appointmentTime: '',
      notes: ''
    });
  };

  const openEditDialog = (booking: Booking) => {
    setSelectedBooking(booking);
    setFormData({
      customerId: booking.customerId,
      serviceId: booking.serviceId,
      staffId: booking.staffId,
      appointmentDate: booking.appointmentDate,
      appointmentTime: booking.appointmentTime,
      notes: booking.notes || ''
    });
    setIsEditDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'completed': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'cancelled': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'in-progress': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'pending': return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Đã xác nhận';
      case 'completed': return 'Hoàn thành';
      case 'cancelled': return 'Đã hủy';
      case 'in-progress': return 'Đang thực hiện';
      case 'pending': return 'Chờ xử lý';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'in-progress': return <Clock className="w-4 h-4" />;
      case 'pending': return <AlertCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const BookingForm = ({ isEdit = false }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="customerId" className="text-white/90">Khách hàng *</Label>
          <Select value={formData.customerId.toString()} onValueChange={(value) => setFormData({ ...formData, customerId: parseInt(value) })}>
            <SelectTrigger className="glass-effect text-white border-white/20 focus:border-amber-400">
              <SelectValue placeholder="Chọn khách hàng" />
            </SelectTrigger>
            <SelectContent className="glass-effect-strong border-white/20">
              <SelectItem value="1" className="text-white hover:bg-white/10">Nguyễn Văn An</SelectItem>
              <SelectItem value="2" className="text-white hover:bg-white/10">Trần Thị Bình</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="serviceId" className="text-white/90">Dịch vụ *</Label>
          <Select value={formData.serviceId.toString()} onValueChange={(value) => setFormData({ ...formData, serviceId: parseInt(value) })}>
            <SelectTrigger className="glass-effect text-white border-white/20 focus:border-amber-400">
              <SelectValue placeholder="Chọn dịch vụ" />
            </SelectTrigger>
            <SelectContent className="glass-effect-strong border-white/20">
              <SelectItem value="1" className="text-white hover:bg-white/10">Cắt Tóc Nam Cơ Bản</SelectItem>
              <SelectItem value="2" className="text-white hover:bg-white/10">Nhuộm Tóc Cao Cấp</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="staffId" className="text-white/90">Nhân viên *</Label>
        <Select value={formData.staffId.toString()} onValueChange={(value) => setFormData({ ...formData, staffId: parseInt(value) })}>
          <SelectTrigger className="glass-effect text-white border-white/20 focus:border-amber-400">
            <SelectValue placeholder="Chọn nhân viên" />
          </SelectTrigger>
          <SelectContent className="glass-effect-strong border-white/20">
            <SelectItem value="1" className="text-white hover:bg-white/10">Thợ Minh</SelectItem>
            <SelectItem value="2" className="text-white hover:bg-white/10">Thợ Lan</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="appointmentDate" className="text-white/90">Ngày hẹn *</Label>
          <Input
            id="appointmentDate"
            type="date"
            value={formData.appointmentDate}
            onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
            className="glass-effect text-white border-white/20 focus:border-amber-400"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="appointmentTime" className="text-white/90">Giờ hẹn *</Label>
          <Select value={formData.appointmentTime} onValueChange={(value) => setFormData({ ...formData, appointmentTime: value })}>
            <SelectTrigger className="glass-effect text-white border-white/20 focus:border-amber-400">
              <SelectValue placeholder="Chọn giờ" />
            </SelectTrigger>
            <SelectContent className="glass-effect-strong border-white/20 max-h-60">
              {timeSlots.map((time) => (
                <SelectItem key={time} value={time} className="text-white hover:bg-white/10">
                  {time}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-white/90">Ghi chú</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="glass-effect text-white border-white/20 focus:border-amber-400"
          placeholder="Ghi chú về lịch đặt..."
          rows={3}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 flex">
      {/* Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Header 
          title="Quản Lý Đặt Lịch" 
          subtitle="Quản lý lịch hẹn và cuộc hẹn của khách hàng"
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Hôm Nay</p>
                    <p className="text-2xl font-bold text-white">32</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                    <CalendarDays className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Đã Xác Nhận</p>
                    <p className="text-2xl font-bold text-white">28</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Chờ Xử Lý</p>
                    <p className="text-2xl font-bold text-white">5</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Đã Hủy</p>
                    <p className="text-2xl font-bold text-white">3</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Actions Bar */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40 w-4 h-4" />
                <Input
                  placeholder="Tìm kiếm lịch đặt..."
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
              
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                    <Plus className="w-4 h-4 mr-2" />
                    Đặt Lịch Mới
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-effect-strong border-white/20 max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-white">Đặt Lịch Mới</DialogTitle>
                    <DialogDescription className="text-white/60">
                      Tạo lịch hẹn mới cho khách hàng
                    </DialogDescription>
                  </DialogHeader>
                  <BookingForm />
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="glass-effect text-white border-white/20">
                      Hủy
                    </Button>
                    <Button onClick={handleCreateBooking} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                      Đặt Lịch
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Bookings Table */}
          <Card className="glass-effect-strong border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Danh Sách Đặt Lịch</CardTitle>
              <CardDescription className="text-white/60">
                Quản lý tất cả lịch hẹn và cuộc hẹn của khách hàng
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-white/10 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/20 hover:bg-white/5">
                      <TableHead className="text-white/80">Khách Hàng</TableHead>
                      <TableHead className="text-white/80">Dịch Vụ</TableHead>
                      <TableHead className="text-white/80">Nhân Viên</TableHead>
                      <TableHead className="text-white/80">Thời Gian</TableHead>
                      <TableHead className="text-white/80">Giá</TableHead>
                      <TableHead className="text-white/80">Trạng Thái</TableHead>
                      <TableHead className="text-white/80">Thao Tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-white/60 py-8">
                          Đang tải dữ liệu...
                        </TableCell>
                      </TableRow>
                    ) : bookings.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-white/60 py-8">
                          Không có dữ liệu đặt lịch
                        </TableCell>
                      </TableRow>
                    ) : (
                      bookings.map((booking) => (
                        <TableRow key={booking.id} className="border-white/10 hover:bg-white/5">
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${booking.customerName}`} />
                                <AvatarFallback className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold">
                                  {booking.customerName.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-white font-medium">{booking.customerName}</p>
                                <p className="text-white/60 text-sm">ID: {booking.customerId}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Scissors className="w-4 h-4 text-amber-400" />
                              <span className="text-white">{booking.serviceName}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <User className="w-4 h-4 text-blue-400" />
                              <span className="text-white">{booking.staffName}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center text-white text-sm">
                                <Calendar className="w-4 h-4 mr-2" />
                                {new Date(booking.appointmentDate).toLocaleDateString('vi-VN')}
                              </div>
                              <div className="flex items-center text-white/60 text-sm">
                                <Clock className="w-4 h-4 mr-2" />
                                {booking.appointmentTime}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-amber-300 font-semibold">
                            {formatCurrency(booking.totalAmount)}
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(booking.status)}>
                              <div className="flex items-center space-x-1">
                                {getStatusIcon(booking.status)}
                                <span>{getStatusText(booking.status)}</span>
                              </div>
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-white/60 hover:text-white hover:bg-white/10">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="glass-effect-strong border-white/20">
                                <DropdownMenuLabel className="text-white">Thao tác</DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-white/20" />
                                <DropdownMenuItem className="text-white hover:bg-white/10 cursor-pointer">
                                  <Eye className="w-4 h-4 mr-2" />
                                  Xem chi tiết
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-white hover:bg-white/10 cursor-pointer"
                                  onClick={() => openEditDialog(booking)}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Chỉnh sửa
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-red-300 hover:bg-red-500/10 cursor-pointer"
                                  onClick={() => handleDeleteBooking(booking.id)}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Xóa
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Edit Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="glass-effect-strong border-white/20 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-white">Chỉnh Sửa Đặt Lịch</DialogTitle>
                <DialogDescription className="text-white/60">
                  Cập nhật thông tin lịch hẹn
                </DialogDescription>
              </DialogHeader>
              <BookingForm isEdit={true} />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="glass-effect text-white border-white/20">
                  Hủy
                </Button>
                <Button onClick={handleEditBooking} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                  Cập Nhật
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}