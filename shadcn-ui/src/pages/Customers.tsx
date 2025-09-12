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
  Users,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  MoreHorizontal,
  UserPlus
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
import { customersAPI, Customer } from '@/lib/api';
import { toast } from 'sonner';

interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  address?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  notes?: string;
}

export default function Customers() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    date_of_birth: '',
    gender: undefined,
    notes: ''
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    loadCustomers();
  }, [pagination.page, searchQuery]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const response = await customersAPI.getAll(pagination.page, pagination.limit);
      
      setCustomers(response.data);
      setPagination(prev => ({
        ...prev,
        total: response.pagination.total,
        pages: response.pagination.pages
      }));
    } catch (error) {
      console.error('Error loading customers:', error);
      toast.error('Không thể tải danh sách khách hàng');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCustomer = async () => {
    try {
      await customersAPI.create({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        date_of_birth: formData.date_of_birth,
        gender: formData.gender,
        notes: formData.notes,
        status: 'active',
        total_visits: 0,
        total_spent: 0,
        is_active: true
      });
      
      setIsCreateDialogOpen(false);
      resetForm();
      loadCustomers();
      toast.success('Thêm khách hàng thành công');
    } catch (error) {
      console.error('Error creating customer:', error);
      toast.error('Không thể thêm khách hàng');
    }
  };

  const handleEditCustomer = async () => {
    if (!selectedCustomer) return;
    
    try {
      await customersAPI.update(selectedCustomer.id, formData);
      
      setIsEditDialogOpen(false);
      setSelectedCustomer(null);
      resetForm();
      loadCustomers();
      toast.success('Cập nhật khách hàng thành công');
    } catch (error) {
      console.error('Error updating customer:', error);
      toast.error('Không thể cập nhật khách hàng');
    }
  };

  const handleDeleteCustomer = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa khách hàng này?')) {
      try {
        await customersAPI.delete(id);
        loadCustomers();
        toast.success('Xóa khách hàng thành công');
      } catch (error) {
        console.error('Error deleting customer:', error);
        toast.error('Không thể xóa khách hàng');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      date_of_birth: '',
      gender: undefined,
      notes: ''
    });
  };

  const openEditDialog = (customer: Customer) => {
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address || '',
      date_of_birth: customer.date_of_birth ? customer.date_of_birth.split('T')[0] : '',
      gender: customer.gender,
      notes: customer.notes || ''
    });
    setIsEditDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'vip': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'active': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'inactive': return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'vip': return 'VIP';
      case 'active': return 'Hoạt động';
      case 'inactive': return 'Không hoạt động';
      default: return status;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const CustomerForm = ({ isEdit = false }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-white/90">Họ và tên *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="glass-effect text-white border-white/20 focus:border-amber-400"
            placeholder="Nhập họ và tên"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-white/90">Số điện thoại *</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="glass-effect text-white border-white/20 focus:border-amber-400"
            placeholder="0123456789"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-white/90">Email *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="glass-effect text-white border-white/20 focus:border-amber-400"
          placeholder="example@email.com"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address" className="text-white/90">Địa chỉ</Label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          className="glass-effect text-white border-white/20 focus:border-amber-400"
          placeholder="Nhập địa chỉ"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date_of_birth" className="text-white/90">Ngày sinh</Label>
          <Input
            id="date_of_birth"
            type="date"
            value={formData.date_of_birth}
            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
            className="glass-effect text-white border-white/20 focus:border-amber-400"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender" className="text-white/90">Giới tính</Label>
          <Select value={formData.gender} onValueChange={(value: 'male' | 'female' | 'other') => setFormData({ ...formData, gender: value })}>
            <SelectTrigger className="glass-effect text-white border-white/20 focus:border-amber-400">
              <SelectValue placeholder="Chọn giới tính" />
            </SelectTrigger>
            <SelectContent className="glass-effect-strong border-white/20">
              <SelectItem value="male" className="text-white hover:bg-white/10">Nam</SelectItem>
              <SelectItem value="female" className="text-white hover:bg-white/10">Nữ</SelectItem>
              <SelectItem value="other" className="text-white hover:bg-white/10">Khác</SelectItem>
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
          placeholder="Ghi chú về khách hàng..."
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
          title="Quản Lý Khách Hàng" 
          subtitle="Quản lý thông tin và lịch sử khách hàng"
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Tổng Khách Hàng</p>
                    <p className="text-2xl font-bold text-white">{pagination.total}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Khách VIP</p>
                    <p className="text-2xl font-bold text-white">{customers.filter(c => c.status === 'vip').length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center">
                    <UserPlus className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Khách Hoạt Động</p>
                    <p className="text-2xl font-bold text-white">{customers.filter(c => c.status === 'active').length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Doanh Thu/Khách</p>
                    <p className="text-2xl font-bold text-white">
                      {customers.length > 0 ? formatCurrency(customers.reduce((sum, c) => sum + c.total_spent, 0) / customers.length) : '0₫'}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-white" />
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
                  placeholder="Tìm kiếm khách hàng..."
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
                    Thêm Khách Hàng
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-effect-strong border-white/20 max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-white">Thêm Khách Hàng Mới</DialogTitle>
                    <DialogDescription className="text-white/60">
                      Nhập thông tin khách hàng mới vào hệ thống
                    </DialogDescription>
                  </DialogHeader>
                  <CustomerForm />
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="glass-effect text-white border-white/20">
                      Hủy
                    </Button>
                    <Button onClick={handleCreateCustomer} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                      Thêm Khách Hàng
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Customers Table */}
          <Card className="glass-effect-strong border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Danh Sách Khách Hàng</CardTitle>
              <CardDescription className="text-white/60">
                Quản lý thông tin và lịch sử của tất cả khách hàng
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-white/10 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/20 hover:bg-white/5">
                      <TableHead className="text-white/80">Khách Hàng</TableHead>
                      <TableHead className="text-white/80">Liên Hệ</TableHead>
                      <TableHead className="text-white/80">Lượt Đến</TableHead>
                      <TableHead className="text-white/80">Tổng Chi Tiêu</TableHead>
                      <TableHead className="text-white/80">Lần Cuối</TableHead>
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
                    ) : customers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-white/60 py-8">
                          Không có dữ liệu khách hàng
                        </TableCell>
                      </TableRow>
                    ) : (
                      customers.map((customer) => (
                        <TableRow key={customer.id} className="border-white/10 hover:bg-white/5">
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${customer.name}`} />
                                <AvatarFallback className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold">
                                  {customer.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-white font-medium">{customer.name}</p>
                                <p className="text-white/60 text-sm">ID: {customer.id}</p>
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
                              {customer.address && (
                                <div className="flex items-center text-white/80 text-sm">
                                  <MapPin className="w-4 h-4 mr-2" />
                                  <span className="truncate max-w-32">{customer.address}</span>
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-white font-semibold">{customer.total_visits}</TableCell>
                          <TableCell className="text-amber-300 font-semibold">
                            {formatCurrency(customer.total_spent)}
                          </TableCell>
                          <TableCell className="text-white/80">
                            {customer.last_visit ? new Date(customer.last_visit).toLocaleDateString('vi-VN') : 'Chưa có'}
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(customer.status)}>
                              {getStatusText(customer.status)}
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
                                  onClick={() => openEditDialog(customer)}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Chỉnh sửa
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-red-300 hover:bg-red-500/10 cursor-pointer"
                                  onClick={() => handleDeleteCustomer(customer.id)}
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

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <p className="text-white/60 text-sm">
                    Hiển thị {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} của {pagination.total} khách hàng
                  </p>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                      disabled={pagination.page === 1}
                      className="glass-effect text-white border-white/20 hover:bg-white/10 disabled:opacity-50"
                    >
                      Trước
                    </Button>
                    <span className="text-white/80 text-sm px-3">
                      Trang {pagination.page} / {pagination.pages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                      disabled={pagination.page === pagination.pages}
                      className="glass-effect text-white border-white/20 hover:bg-white/10 disabled:opacity-50"
                    >
                      Sau
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Edit Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="glass-effect-strong border-white/20 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-white">Chỉnh Sửa Khách Hàng</DialogTitle>
                <DialogDescription className="text-white/60">
                  Cập nhật thông tin khách hàng
                </DialogDescription>
              </DialogHeader>
              <CustomerForm isEdit={true} />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="glass-effect text-white border-white/20">
                  Hủy
                </Button>
                <Button onClick={handleEditCustomer} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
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