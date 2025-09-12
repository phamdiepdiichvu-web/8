import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  Database,
  Mail,
  Phone,
  MapPin,
  Clock,
  DollarSign,
  Save,
  Upload,
  Eye,
  EyeOff
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

export default function Settings() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Profile settings
  const [profileData, setProfileData] = useState({
    name: 'Admin LuxBer',
    email: 'admin@luxber.com',
    phone: '0123456789',
    address: '123 Đường ABC, Quận 1, TP.HCM',
    avatar: ''
  });

  // Business settings
  const [businessData, setBusinessData] = useState({
    businessName: 'LuxBer Hair Salon',
    businessAddress: '123 Đường ABC, Quận 1, TP.HCM',
    businessPhone: '0123456789',
    businessEmail: 'info@luxber.com',
    businessHours: {
      open: '08:00',
      close: '20:00'
    },
    currency: 'VND',
    timezone: 'Asia/Ho_Chi_Minh'
  });

  // Notification settings
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    bookingReminders: true,
    paymentAlerts: true,
    staffUpdates: false
  });

  // Security settings
  const [securityData, setSecurityData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactorAuth: false,
    sessionTimeout: '30'
  });

  const handleSaveProfile = () => {
    // Save profile logic
    console.log('Saving profile:', profileData);
  };

  const handleSaveBusiness = () => {
    // Save business logic
    console.log('Saving business:', businessData);
  };

  const handleSaveNotifications = () => {
    // Save notifications logic
    console.log('Saving notifications:', notifications);
  };

  const handleSaveSecurity = () => {
    // Save security logic
    console.log('Saving security:', securityData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 flex">
      {/* Sidebar */}
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <Header 
          title="Cài Đặt Hệ Thống" 
          subtitle="Quản lý cấu hình và tùy chỉnh hệ thống"
        />
        
        <main className="flex-1 p-6 overflow-y-auto">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="glass-effect border-white/20 p-1">
              <TabsTrigger value="profile" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <User className="w-4 h-4 mr-2" />
                Hồ Sơ
              </TabsTrigger>
              <TabsTrigger value="business" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <Globe className="w-4 h-4 mr-2" />
                Doanh Nghiệp
              </TabsTrigger>
              <TabsTrigger value="notifications" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <Bell className="w-4 h-4 mr-2" />
                Thông Báo
              </TabsTrigger>
              <TabsTrigger value="security" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <Shield className="w-4 h-4 mr-2" />
                Bảo Mật
              </TabsTrigger>
              <TabsTrigger value="system" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-300">
                <Database className="w-4 h-4 mr-2" />
                Hệ Thống
              </TabsTrigger>
            </TabsList>

            {/* Profile Settings */}
            <TabsContent value="profile" className="space-y-6">
              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <User className="w-5 h-5 mr-2 text-amber-400" />
                    Thông Tin Cá Nhân
                  </CardTitle>
                  <CardDescription className="text-white/60">
                    Quản lý thông tin hồ sơ cá nhân của bạn
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center space-x-6">
                    <Avatar className="w-24 h-24">
                      <AvatarImage src={profileData.avatar} />
                      <AvatarFallback className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-2xl font-bold">
                        {profileData.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <Button variant="outline" className="glass-effect text-white border-white/20 hover:bg-white/10">
                        <Upload className="w-4 h-4 mr-2" />
                        Tải Ảnh Lên
                      </Button>
                      <p className="text-white/60 text-sm mt-2">JPG, PNG tối đa 2MB</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-white/90">Họ và tên</Label>
                      <Input
                        id="name"
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-white/90">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-white/90">Số điện thoại</Label>
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address" className="text-white/90">Địa chỉ</Label>
                      <Input
                        id="address"
                        value={profileData.address}
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <Button onClick={handleSaveProfile} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Lưu Thay Đổi
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Business Settings */}
            <TabsContent value="business" className="space-y-6">
              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Globe className="w-5 h-5 mr-2 text-amber-400" />
                    Thông Tin Doanh Nghiệp
                  </CardTitle>
                  <CardDescription className="text-white/60">
                    Cấu hình thông tin salon và doanh nghiệp
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="businessName" className="text-white/90">Tên doanh nghiệp</Label>
                      <Input
                        id="businessName"
                        value={businessData.businessName}
                        onChange={(e) => setBusinessData({ ...businessData, businessName: e.target.value })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="businessEmail" className="text-white/90">Email doanh nghiệp</Label>
                      <Input
                        id="businessEmail"
                        type="email"
                        value={businessData.businessEmail}
                        onChange={(e) => setBusinessData({ ...businessData, businessEmail: e.target.value })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessAddress" className="text-white/90">Địa chỉ doanh nghiệp</Label>
                    <Textarea
                      id="businessAddress"
                      value={businessData.businessAddress}
                      onChange={(e) => setBusinessData({ ...businessData, businessAddress: e.target.value })}
                      className="glass-effect text-white border-white/20 focus:border-amber-400"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="businessPhone" className="text-white/90">Số điện thoại</Label>
                      <Input
                        id="businessPhone"
                        value={businessData.businessPhone}
                        onChange={(e) => setBusinessData({ ...businessData, businessPhone: e.target.value })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="currency" className="text-white/90">Đơn vị tiền tệ</Label>
                      <Select value={businessData.currency} onValueChange={(value) => setBusinessData({ ...businessData, currency: value })}>
                        <SelectTrigger className="glass-effect text-white border-white/20 focus:border-amber-400">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="glass-effect-strong border-white/20">
                          <SelectItem value="VND" className="text-white hover:bg-white/10">VND (₫)</SelectItem>
                          <SelectItem value="USD" className="text-white hover:bg-white/10">USD ($)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="timezone" className="text-white/90">Múi giờ</Label>
                      <Select value={businessData.timezone} onValueChange={(value) => setBusinessData({ ...businessData, timezone: value })}>
                        <SelectTrigger className="glass-effect text-white border-white/20 focus:border-amber-400">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="glass-effect-strong border-white/20">
                          <SelectItem value="Asia/Ho_Chi_Minh" className="text-white hover:bg-white/10">Việt Nam (GMT+7)</SelectItem>
                          <SelectItem value="UTC" className="text-white hover:bg-white/10">UTC (GMT+0)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="openTime" className="text-white/90">Giờ mở cửa</Label>
                      <Input
                        id="openTime"
                        type="time"
                        value={businessData.businessHours.open}
                        onChange={(e) => setBusinessData({ 
                          ...businessData, 
                          businessHours: { ...businessData.businessHours, open: e.target.value }
                        })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="closeTime" className="text-white/90">Giờ đóng cửa</Label>
                      <Input
                        id="closeTime"
                        type="time"
                        value={businessData.businessHours.close}
                        onChange={(e) => setBusinessData({ 
                          ...businessData, 
                          businessHours: { ...businessData.businessHours, close: e.target.value }
                        })}
                        className="glass-effect text-white border-white/20 focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <Button onClick={handleSaveBusiness} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Lưu Cài Đặt
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notification Settings */}
            <TabsContent value="notifications" className="space-y-6">
              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Bell className="w-5 h-5 mr-2 text-amber-400" />
                    Cài Đặt Thông Báo
                  </CardTitle>
                  <CardDescription className="text-white/60">
                    Quản lý các loại thông báo và cảnh báo
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-white/90">Thông báo Email</Label>
                        <p className="text-white/60 text-sm">Nhận thông báo qua email</p>
                      </div>
                      <Switch
                        checked={notifications.emailNotifications}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, emailNotifications: checked })}
                      />
                    </div>

                    <Separator className="bg-white/20" />

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-white/90">Thông báo SMS</Label>
                        <p className="text-white/60 text-sm">Nhận thông báo qua tin nhắn</p>
                      </div>
                      <Switch
                        checked={notifications.smsNotifications}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, smsNotifications: checked })}
                      />
                    </div>

                    <Separator className="bg-white/20" />

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-white/90">Thông báo Push</Label>
                        <p className="text-white/60 text-sm">Nhận thông báo trên trình duyệt</p>
                      </div>
                      <Switch
                        checked={notifications.pushNotifications}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, pushNotifications: checked })}
                      />
                    </div>

                    <Separator className="bg-white/20" />

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-white/90">Nhắc nhở đặt lịch</Label>
                        <p className="text-white/60 text-sm">Thông báo về lịch hẹn sắp tới</p>
                      </div>
                      <Switch
                        checked={notifications.bookingReminders}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, bookingReminders: checked })}
                      />
                    </div>

                    <Separator className="bg-white/20" />

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-white/90">Cảnh báo thanh toán</Label>
                        <p className="text-white/60 text-sm">Thông báo về các giao dịch thanh toán</p>
                      </div>
                      <Switch
                        checked={notifications.paymentAlerts}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, paymentAlerts: checked })}
                      />
                    </div>

                    <Separator className="bg-white/20" />

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-white/90">Cập nhật nhân viên</Label>
                        <p className="text-white/60 text-sm">Thông báo về hoạt động của nhân viên</p>
                      </div>
                      <Switch
                        checked={notifications.staffUpdates}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, staffUpdates: checked })}
                      />
                    </div>
                  </div>

                  <Button onClick={handleSaveNotifications} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Lưu Cài Đặt
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Settings */}
            <TabsContent value="security" className="space-y-6">
              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-amber-400" />
                    Cài Đặt Bảo Mật
                  </CardTitle>
                  <CardDescription className="text-white/60">
                    Quản lý mật khẩu và bảo mật tài khoản
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword" className="text-white/90">Mật khẩu hiện tại</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showPassword ? "text" : "password"}
                          value={securityData.currentPassword}
                          onChange={(e) => setSecurityData({ ...securityData, currentPassword: e.target.value })}
                          className="glass-effect text-white border-white/20 focus:border-amber-400 pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 text-white/60 hover:text-white"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="newPassword" className="text-white/90">Mật khẩu mới</Label>
                        <Input
                          id="newPassword"
                          type="password"
                          value={securityData.newPassword}
                          onChange={(e) => setSecurityData({ ...securityData, newPassword: e.target.value })}
                          className="glass-effect text-white border-white/20 focus:border-amber-400"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword" className="text-white/90">Xác nhận mật khẩu</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={securityData.confirmPassword}
                          onChange={(e) => setSecurityData({ ...securityData, confirmPassword: e.target.value })}
                          className="glass-effect text-white border-white/20 focus:border-amber-400"
                        />
                      </div>
                    </div>

                    <Separator className="bg-white/20" />

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-white/90">Xác thực hai yếu tố (2FA)</Label>
                        <p className="text-white/60 text-sm">Tăng cường bảo mật với xác thực 2 lớp</p>
                      </div>
                      <Switch
                        checked={securityData.twoFactorAuth}
                        onCheckedChange={(checked) => setSecurityData({ ...securityData, twoFactorAuth: checked })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="sessionTimeout" className="text-white/90">Thời gian hết phiên (phút)</Label>
                      <Select value={securityData.sessionTimeout} onValueChange={(value) => setSecurityData({ ...securityData, sessionTimeout: value })}>
                        <SelectTrigger className="glass-effect text-white border-white/20 focus:border-amber-400">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="glass-effect-strong border-white/20">
                          <SelectItem value="15" className="text-white hover:bg-white/10">15 phút</SelectItem>
                          <SelectItem value="30" className="text-white hover:bg-white/10">30 phút</SelectItem>
                          <SelectItem value="60" className="text-white hover:bg-white/10">1 giờ</SelectItem>
                          <SelectItem value="120" className="text-white hover:bg-white/10">2 giờ</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button onClick={handleSaveSecurity} className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                    <Save className="w-4 h-4 mr-2" />
                    Cập Nhật Bảo Mật
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* System Settings */}
            <TabsContent value="system" className="space-y-6">
              <Card className="glass-effect-strong border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Database className="w-5 h-5 mr-2 text-amber-400" />
                    Cài Đặt Hệ Thống
                  </CardTitle>
                  <CardDescription className="text-white/60">
                    Cấu hình kỹ thuật và sao lưu dữ liệu
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <Card className="glass-effect border-white/10">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-white font-semibold">Sao Lưu Dữ Liệu</h3>
                          <Database className="w-5 h-5 text-blue-400" />
                        </div>
                        <p className="text-white/60 text-sm mb-4">Sao lưu cuối: 15/01/2024 14:30</p>
                        <Button variant="outline" className="w-full glass-effect text-white border-white/20 hover:bg-white/10">
                          Sao Lưu Ngay
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="glass-effect border-white/10">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-white font-semibold">Phiên Bản Hệ Thống</h3>
                          <SettingsIcon className="w-5 h-5 text-amber-400" />
                        </div>
                        <p className="text-white/60 text-sm mb-4">LuxBer Admin v2.1.0</p>
                        <Button variant="outline" className="w-full glass-effect text-white border-white/20 hover:bg-white/10">
                          Kiểm Tra Cập Nhật
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-white font-semibold">Thông Tin Hệ Thống</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/60">Dung lượng sử dụng:</span>
                        <span className="text-white">2.3 GB / 10 GB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Số lượng khách hàng:</span>
                        <span className="text-white">1,234</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Số lượng đặt lịch:</span>
                        <span className="text-white">5,678</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Uptime hệ thống:</span>
                        <span className="text-white">99.9%</span>
                      </div>
                    </div>
                  </div>

                  <Separator className="bg-white/20" />

                  <div className="flex space-x-4">
                    <Button variant="outline" className="glass-effect text-white border-white/20 hover:bg-white/10">
                      Xuất Dữ Liệu
                    </Button>
                    <Button variant="outline" className="glass-effect text-white border-white/20 hover:bg-white/10">
                      Nhập Dữ Liệu
                    </Button>
                    <Button variant="outline" className="glass-effect text-red-300 border-red-500/30 hover:bg-red-500/10">
                      Khôi Phục Hệ Thống
                    </Button>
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