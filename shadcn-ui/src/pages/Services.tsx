import { useState, useEffect } from 'react';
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
  Scissors,
  Clock,
  DollarSign,
  MoreHorizontal,
  Package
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
import { Switch } from '@/components/ui/switch';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { servicesAPI, Service } from '@/lib/api';
import { toast } from 'sonner';

interface ServiceFormData {
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  is_active: boolean;
}

export default function Services() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [formData, setFormData] = useState<ServiceFormData>({
    name: '',
    description: '',
    price: 0,
    duration: 30,
    category: '',
    is_active: true
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const categories = ['Cắt Tóc', 'Nhuộm Tóc', 'Tạo Kiểu', 'Chăm Sóc', 'Massage', 'Khác'];

  useEffect(() => {
    loadServices();
  }, [pagination.page, searchQuery]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const response = await servicesAPI.getAll(pagination.page, pagination.limit);
      
      setServices(response.data);
      setPagination(prev => ({
        ...prev,
        total: response.pagination.total,
        pages: response.pagination.pages
      }));
    } catch (error) {
      console.error('Error loading services:', error);
      toast.error('Không thể tải danh sách dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateService = async () => {
    try {
      await servicesAPI.create(formData);
      
      setIsCreateDialogOpen(false);
      resetForm();
      loadServices();
      toast.success('Thêm dịch vụ thành công');
    } catch (error) {
      console.error('Error creating service:', error);
      toast.error('Không thể thêm dịch vụ');
    }
  };

  const handleEditService = async () => {
    if (!selectedService) return;
    
    try {
      await servicesAPI.update(selectedService.id, formData);
      
      setIsEditDialogOpen(false);
      setSelectedService(null);
      resetForm();
      loadServices();
      toast.success('Cập nhật dịch vụ thành công');
    } catch (error) {
      console.error('Error updating service:', error);
      toast.error('Không thể cập nhật dịch vụ');
    }
  };

  const handleDeleteService = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa dịch vụ này?')) {
      try {
        await servicesAPI.delete(id);
        loadServices();
        toast.success('Xóa dịch vụ thành công');
      } catch (error) {
        console.error('Error deleting service:', error);
        toast.error('Không thể xóa dịch vụ');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: 0,
      duration: 30,
      category: '',
      is_active: true
    });
  };

  const openEditDialog = (service: Service) => {
    setSelectedService(service);
    setFormData({
      name: service.name,
      description: service.description || '',
      price: service.price,
      duration: service.duration,
      category: service.category,
      is_active: service.is_active
    });
    setIsEditDialogOpen(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} phút`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}p` : `${hours} giờ`;
  };

  const ServiceForm = ({ isEdit = false }) => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-white/90">Tên dịch vụ *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="glass-effect text-white border-white/20 focus:border-amber-400"
          placeholder="Nhập tên dịch vụ"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-white/90">Mô tả</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="glass-effect text-white border-white/20 focus:border-amber-400"
          placeholder="Mô tả chi tiết về dịch vụ..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price" className="text-white/90">Giá dịch vụ (VND) *</Label>
          <Input
            id="price"
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
            className="glass-effect text-white border-white/20 focus:border-amber-400"
            placeholder="150000"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration" className="text-white/90">Thời gian (phút) *</Label>
          <Input
            id="duration"
            type="number"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 30 })}
            className="glass-effect text-white border-white/20 focus:border-amber-400"
            placeholder="30"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category" className="text-white/90">Danh mục *</Label>
        <Input
          id="category"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          className="glass-effect text-white border-white/20 focus:border-amber-400"
          placeholder="Chọn hoặc nhập danh mục"
          list="categories"
          required
        />
        <datalist id="categories">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
      </div>

      <div className="flex items-center space-x-2">
        <Switch
          id="is_active"
          checked={formData.is_active}
          onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
        />
        <Label htmlFor="is_active" className="text-white/90">Kích hoạt dịch vụ</Label>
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
          title="Quản Lý Dịch Vụ" 
          subtitle="Quản lý danh mục dịch vụ và giá cả"
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Tổng Dịch Vụ</p>
                    <p className="text-2xl font-bold text-white">{pagination.total}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Dịch Vụ Hoạt Động</p>
                    <p className="text-2xl font-bold text-white">{services.filter(s => s.is_active).length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center">
                    <Scissors className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect-strong border-white/20 hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/60 text-sm">Giá Trung Bình</p>
                    <p className="text-2xl font-bold text-white">
                      {services.length > 0 ? formatCurrency(services.reduce((sum, s) => sum + s.price, 0) / services.length) : '0₫'}
                    </p>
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
                    <p className="text-white/60 text-sm">Thời Gian TB</p>
                    <p className="text-2xl font-bold text-white">
                      {services.length > 0 ? `${Math.round(services.reduce((sum, s) => sum + s.duration, 0) / services.length)} phút` : '0 phút'}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-white" />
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
                  placeholder="Tìm kiếm dịch vụ..."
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
                    Thêm Dịch Vụ
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-effect-strong border-white/20 max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-white">Thêm Dịch Vụ Mới</DialogTitle>
                    <DialogDescription className="text-white/60">
                      Tạo dịch vụ mới cho salon
                    </DialogDescription>
                  </DialogHeader>
                  <ServiceForm />
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="glass-effect text-white border-white/20">
                      Hủy
                    </Button>
                    <Button onClick={handleCreateService} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                      Thêm Dịch Vụ
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Services Table */}
          <Card className="glass-effect-strong border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Danh Sách Dịch Vụ</CardTitle>
              <CardDescription className="text-white/60">
                Quản lý tất cả dịch vụ và giá cả của salon
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-white/10 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/20 hover:bg-white/5">
                      <TableHead className="text-white/80">Dịch Vụ</TableHead>
                      <TableHead className="text-white/80">Danh Mục</TableHead>
                      <TableHead className="text-white/80">Giá</TableHead>
                      <TableHead className="text-white/80">Thời Gian</TableHead>
                      <TableHead className="text-white/80">Trạng Thái</TableHead>
                      <TableHead className="text-white/80">Thao Tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-white/60 py-8">
                          Đang tải dữ liệu...
                        </TableCell>
                      </TableRow>
                    ) : services.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-white/60 py-8">
                          Không có dữ liệu dịch vụ
                        </TableCell>
                      </TableRow>
                    ) : (
                      services.map((service) => (
                        <TableRow key={service.id} className="border-white/10 hover:bg-white/5">
                          <TableCell>
                            <div>
                              <p className="text-white font-medium">{service.name}</p>
                              {service.description && (
                                <p className="text-white/60 text-sm truncate max-w-64">{service.description}</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="glass-effect text-white border-white/20">
                              {service.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-amber-300 font-semibold">
                            {formatCurrency(service.price)}
                          </TableCell>
                          <TableCell className="text-white">
                            {formatDuration(service.duration)}
                          </TableCell>
                          <TableCell>
                            <Badge className={service.is_active ? 'bg-green-500/20 text-green-300 border-green-500/30' : 'bg-gray-500/20 text-gray-300 border-gray-500/30'}>
                              {service.is_active ? 'Hoạt động' : 'Tạm dừng'}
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
                                  onClick={() => openEditDialog(service)}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Chỉnh sửa
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-red-300 hover:bg-red-500/10 cursor-pointer"
                                  onClick={() => handleDeleteService(service.id)}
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
                <DialogTitle className="text-white">Chỉnh Sửa Dịch Vụ</DialogTitle>
                <DialogDescription className="text-white/60">
                  Cập nhật thông tin dịch vụ
                </DialogDescription>
              </DialogHeader>
              <ServiceForm isEdit={true} />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="glass-effect text-white border-white/20">
                  Hủy
                </Button>
                <Button onClick={handleEditService} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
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