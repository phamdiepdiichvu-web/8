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
  DollarSign,
  MoreHorizontal,
  UserCheck,
  Calendar,
  Award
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
import { Switch } from '@/components/ui/switch';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { staffAPI, Staff } from '@/lib/api';
import { toast } from 'sonner';

interface StaffFormData {
  name: string;
  email: string;
  phone: string;
  position: string;
  salary: number;
  hire_date: string;
  skills?: string;
}

export default function StaffPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [formData, setFormData] = useState<StaffFormData>({
    name: '',
    email: '',
    phone: '',
    position: '',
    salary: 0,
    hire_date: '',
    skills: ''
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const positions = ['Thợ Cắt Tóc Chính', 'Thợ Cắt Tóc', 'Chuyên Viên Nhuộm', 'Chuyên Viên Tạo Kiểu', 'Lễ Tân', 'Quản Lý'];

  useEffect(() => {
    loadStaff();
  }, [pagination.page, searchQuery]);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const response = await staffAPI.getAll(pagination.page, pagination.limit);
      
      setStaff(response.data);
      setPagination(prev => ({
        ...prev,
        total: response.pagination.total,
        pages: response.pagination.pages
      }));
    } catch (error) {
      console.error('Error loading staff:', error);
      toast.error('Không thể tải danh sách nhân viên');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStaff = async () => {
    try {
      await staffAPI.create({
        ...formData,
        is_active: true
      });
      
      setIsCreateDialogOpen(false);
      resetForm();
      loadStaff();
      toast.success('Thêm nhân viên thành công');
    } catch (error) {
      console.error('Error creating staff:', error);
      toast.error('Không thể thêm nhân viên');
    }
  };

  const handleEditStaff = async () => {
    if (!selectedStaff) return;
    
    try {
      await staffAPI.update(selectedStaff.id, formData);
      
      setIsEditDialogOpen(false);
      setSelectedStaff(null);
      resetForm();
      loadStaff();
      toast.success('Cập nhật nhân viên thành công');
    } catch (error) {
      console.error('Error updating staff:', error);
      toast.error('Không thể cập nhật nhân viên');
    }
  };

  const handleDeleteStaff = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này?')) {
      try {
        await staffAPI.delete(id);
        loadStaff();
        toast.success('Xóa nhân viên thành công');
      } catch (error) {
        console.error('Error deleting staff:', error);
        toast.error('Không thể xóa nhân viên');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      position: '',
      salary: 0,
      hire_date: '',
      skills: ''
    });
  };

  const openEditDialog = (staffMember: Staff) => {
    setSelectedStaff(staffMember);
    setFormData({
      name: staffMember.name,
      email: staffMember.email,
      phone: staffMember.phone,
      position: staffMember.position,
      salary: staffMember.salary || 0,
      hire_date: staffMember.hire_date ? staffMember.hire_date.split('T')[0] : '',
      skills: staffMember.skills || ''
    });
    setIsEditDialogOpen(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const StaffForm = ({ isEdit = false }) => (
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
          placeholder="example@luxber.com"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="position" className="text-white/90">Vị trí *</Label>
          <Input
            id="position"
            value={formData.position}
            onChange={(e) => setFormData({ ...formData, position: e.target.value })}
            className="glass-effect text-white border-white/20 focus:border-amber-400"
            placeholder="Chọn vị trí"
            list="positions"
            required
          />
          <datalist id="positions">
            {positions.map((position) => (
              <option key={position} value={position} />
            ))}
          </datalist>
        </div>
        <div className="space-y-2">
          <Label htmlFor="salary" className="text-white/90">Lương (VND)</Label>
          <Input
            id="salary"
            type="number"
            value={formData.salary}
            onChange={(e) => setFormData({ ...formData, salary: parseInt(e.target.value) || 0 })}
            className="glass-effect text-white border-white/20 focus:border-amber-400"
            placeholder="15000000"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="hire_date" className="text-white/90">Ngày vào làm *</Label>
        <Input
          id="hire_date"
          type="date"
          value={formData.hire_date}
          onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
          className="glass-effect text-white border-white/20 focus:border-amber-400"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills" className="text-white/90">Kỹ năng</Label>
        <Input
          id="skills"
          value={formData.skills}
          onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
          className="glass-effect text-white border-white/20 focus:border-amber-400"
          placeholder="Cắt tóc, Nhuộm tóc, Tạo kiểu..."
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
          title="Quản Lý Nhân Viên" 
          subtitle="Quản lý thông tin và lương của nhân viên"
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Tổng Nhân Viên</p>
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
                    <p className="text-white/60 text-sm">Đang Làm Việc</p>
                    <p className="text-2xl font-bold text-white">{staff.filter(s => s.is_active).length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Lương Trung Bình</p>
                    <p className="text-2xl font-bold text-white">
                      {staff.length > 0 ? formatCurrency(staff.reduce((sum, s) => sum + (s.salary || 0), 0) / staff.length) : '0₫'}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Thâm Niên TB</p>
                    <p className="text-2xl font-bold text-white">2.3 năm</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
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
                  placeholder="Tìm kiếm nhân viên..."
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
                    Thêm Nhân Viên
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-effect-strong border-white/20 max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-white">Thêm Nhân Viên Mới</DialogTitle>
                    <DialogDescription className="text-white/60">
                      Thêm thông tin nhân viên mới vào hệ thống
                    </DialogDescription>
                  </DialogHeader>
                  <StaffForm />
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="glass-effect text-white border-white/20">
                      Hủy
                    </Button>
                    <Button onClick={handleCreateStaff} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                      Thêm Nhân Viên
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Staff Table */}
          <Card className="glass-effect-strong border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Danh Sách Nhân Viên</CardTitle>
              <CardDescription className="text-white/60">
                Quản lý thông tin và lương của tất cả nhân viên
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-white/10 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/20 hover:bg-white/5">
                      <TableHead className="text-white/80">Nhân Viên</TableHead>
                      <TableHead className="text-white/80">Liên Hệ</TableHead>
                      <TableHead className="text-white/80">Vị Trí</TableHead>
                      <TableHead className="text-white/80">Lương</TableHead>
                      <TableHead className="text-white/80">Kỹ Năng</TableHead>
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
                    ) : staff.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-white/60 py-8">
                          Không có dữ liệu nhân viên
                        </TableCell>
                      </TableRow>
                    ) : (
                      staff.map((staffMember) => (
                        <TableRow key={staffMember.id} className="border-white/10 hover:bg-white/5">
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={staffMember.avatar} />
                                <AvatarFallback className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold">
                                  {staffMember.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-white font-medium">{staffMember.name}</p>
                                <p className="text-white/60 text-sm flex items-center">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  {new Date(staffMember.hire_date).toLocaleDateString('vi-VN')}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center text-white/80 text-sm">
                                <Mail className="w-4 h-4 mr-2" />
                                {staffMember.email}
                              </div>
                              <div className="flex items-center text-white/80 text-sm">
                                <Phone className="w-4 h-4 mr-2" />
                                {staffMember.phone}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="glass-effect text-white border-white/20">
                              {staffMember.position}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-amber-300 font-semibold">
                            {staffMember.salary ? formatCurrency(staffMember.salary) : 'Chưa cập nhật'}
                          </TableCell>
                          <TableCell>
                            <div className="text-white/80 text-sm">
                              {staffMember.skills || 'Chưa cập nhật'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={staffMember.is_active ? 'bg-green-500/20 text-green-300 border-green-500/30' : 'bg-gray-500/20 text-gray-300 border-gray-500/30'}>
                              {staffMember.is_active ? 'Hoạt động' : 'Nghỉ việc'}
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
                                  onClick={() => openEditDialog(staffMember)}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Chỉnh sửa
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-red-300 hover:bg-red-500/10 cursor-pointer"
                                  onClick={() => handleDeleteStaff(staffMember.id)}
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
                <DialogTitle className="text-white">Chỉnh Sửa Nhân Viên</DialogTitle>
                <DialogDescription className="text-white/60">
                  Cập nhật thông tin nhân viên
                </DialogDescription>
              </DialogHeader>
              <StaffForm isEdit={true} />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="glass-effect text-white border-white/20">
                  Hủy
                </Button>
                <Button onClick={handleEditStaff} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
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