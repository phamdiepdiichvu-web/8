import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Bell, 
  Settings, 
  User, 
  Moon, 
  Sun,
  Menu,
  Plus,
  Filter,
  Download
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onMenuToggle?: () => void;
  showMobileMenu?: boolean;
}

export default function Header({ title, subtitle, onMenuToggle, showMobileMenu = false }: HeaderProps) {
  const [isDark, setIsDark] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifications = [
    { id: 1, title: 'Khách hàng mới đặt lịch', time: '2 phút trước', type: 'booking' },
    { id: 2, title: 'Thanh toán thành công', time: '5 phút trước', type: 'payment' },
    { id: 3, title: 'Đánh giá 5 sao mới', time: '10 phút trước', type: 'review' }
  ];

  return (
    <header className="h-16 bg-white/5 backdrop-blur-md border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-10">
      {/* Left Section */}
      <div className="flex items-center space-x-4">
        {showMobileMenu && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onMenuToggle}
            className="text-white/70 hover:text-amber-300 lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </Button>
        )}
        
        <div>
          <h1 className="text-xl font-bold text-white">{title}</h1>
          {subtitle && (
            <p className="text-sm text-white/60">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Center Section - Search */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40 w-4 h-4" />
          <Input
            placeholder="Tìm kiếm khách hàng, đặt lịch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 glass-effect border-white/20 text-white placeholder:text-white/40 focus:border-amber-400"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-3">
        {/* Quick Actions */}
        <div className="hidden lg:flex items-center space-x-2">
          <Button size="sm" className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
            <Plus className="w-4 h-4 mr-2" />
            Đặt Lịch Mới
          </Button>
          
          <Button variant="outline" size="sm" className="glass-effect text-white border-white/20 hover:bg-white/10">
            <Filter className="w-4 h-4 mr-2" />
            Lọc
          </Button>
          
          <Button variant="outline" size="sm" className="glass-effect text-white border-white/20 hover:bg-white/10">
            <Download className="w-4 h-4 mr-2" />
            Xuất
          </Button>
        </div>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsDark(!isDark)}
          className="text-white/70 hover:text-amber-300 hover:bg-white/10"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="text-white/70 hover:text-amber-300 hover:bg-white/10 relative">
              <Bell className="w-5 h-5" />
              <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 bg-red-500 text-white text-xs flex items-center justify-center">
                {notifications.length}
              </Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 glass-effect-strong border-white/20">
            <DropdownMenuLabel className="text-white">Thông Báo</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/20" />
            {notifications.map((notification) => (
              <DropdownMenuItem key={notification.id} className="text-white hover:bg-white/10 cursor-pointer">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{notification.title}</p>
                  <p className="text-xs text-white/60">{notification.time}</p>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="bg-white/20" />
            <DropdownMenuItem className="text-amber-300 hover:bg-white/10 cursor-pointer text-center">
              Xem tất cả thông báo
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Settings */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="text-white/70 hover:text-amber-300 hover:bg-white/10">
              <Settings className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="glass-effect-strong border-white/20">
            <DropdownMenuLabel className="text-white">Cài Đặt</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/20" />
            <DropdownMenuItem className="text-white hover:bg-white/10 cursor-pointer">
              <User className="w-4 h-4 mr-2" />
              Hồ Sơ Cá Nhân
            </DropdownMenuItem>
            <DropdownMenuItem className="text-white hover:bg-white/10 cursor-pointer">
              <Settings className="w-4 h-4 mr-2" />
              Cài Đặt Hệ Thống
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}