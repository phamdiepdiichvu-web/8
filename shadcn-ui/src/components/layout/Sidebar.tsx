import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  LayoutDashboard, 
  Database, 
  Users, 
  Calendar, 
  Settings, 
  LogOut, 
  Scissors, 
  ChevronLeft,
  ChevronRight,
  Bell,
  Star,
  TrendingUp,
  DollarSign,
  Clock,
  UserCheck,
  Package
} from 'lucide-react';
import { tokenManager } from '@/lib/auth';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = tokenManager.getUser();

  const handleLogout = () => {
    tokenManager.removeToken();
    navigate('/');
  };

  const menuItems = [
    {
      title: 'Tổng Quan',
      icon: LayoutDashboard,
      path: '/dashboard',
      badge: null
    },
    {
      title: 'Khách Hàng',
      icon: Users,
      path: '/customers',
      badge: '234'
    },
    {
      title: 'Dịch Vụ',
      icon: Package,
      path: '/services',
      badge: '24'
    },
    {
      title: 'Nhân Viên',
      icon: UserCheck,
      path: '/staff',
      badge: '12'
    },
    {
      title: 'Đặt Lịch',
      icon: Calendar,
      path: '/bookings',
      badge: '47'
    },
    {
      title: 'Quản Lý Dữ Liệu',
      icon: Database,
      path: '/data',
      badge: null
    },
    {
      title: 'Báo Cáo',
      icon: TrendingUp,
      path: '/reports',
      badge: null
    },
    {
      title: 'Cài Đặt',
      icon: Settings,
      path: '/settings',
      badge: null
    }
  ];

  const quickStats = [
    { label: 'Hôm nay', value: '47', icon: Users, color: 'text-green-400' },
    { label: 'Doanh thu', value: '8.9M', icon: DollarSign, color: 'text-yellow-400' },
    { label: 'Đánh giá', value: '4.9', icon: Star, color: 'text-amber-400' },
    { label: 'Chờ', value: '5', icon: Clock, color: 'text-blue-400' }
  ];

  return (
    <div className={`${collapsed ? 'w-16' : 'w-64'} h-screen bg-gradient-to-b from-slate-900 to-slate-800 border-r border-white/10 transition-all duration-300 flex flex-col relative z-20`}>
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Scissors className="w-8 h-8 text-amber-400 animate-pulse" />
                <div className="absolute inset-0 w-8 h-8 bg-amber-400 rounded-full opacity-20 animate-ping"></div>
              </div>
              <span className="text-2xl font-bold gradient-text">LuxBer Admin</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="text-white/60 hover:text-amber-300 hover:bg-white/10 p-2"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-white/10">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'space-x-3'}`}>
          <Avatar className="w-10 h-10 ring-2 ring-amber-400/50">
            <AvatarImage src={user?.avatar} />
            <AvatarFallback className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold">
              {user?.name?.charAt(0) || 'A'}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold truncate">{user?.name || 'Admin'}</p>
              <p className="text-white/60 text-sm truncate capitalize">{user?.role || 'admin'}</p>
            </div>
          )}
          {!collapsed && (
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-amber-300 p-1">
              <Bell className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      {!collapsed && (
        <div className="p-4 border-b border-white/10">
          <h3 className="text-white/80 text-sm font-semibold mb-3">Thống Kê Nhanh</h3>
          <div className="grid grid-cols-2 gap-2">
            {quickStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="glass-effect rounded-lg p-2 hover:bg-white/10 transition-colors cursor-pointer group">
                  <div className="flex items-center space-x-2">
                    <Icon className={`w-4 h-4 ${stat.color} group-hover:scale-110 transition-transform`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-white font-semibold text-sm">{stat.value}</p>
                      <p className="text-white/60 text-xs truncate">{stat.label}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={index}
              to={item.path}
              className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border border-amber-500/30' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-5 h-5 ${isActive ? 'text-amber-400' : 'group-hover:text-amber-300'} transition-colors`} />
                {!collapsed && (
                  <span className="font-medium">{item.title}</span>
                )}
              </div>
              {!collapsed && item.badge && (
                <Badge variant="secondary" className="bg-amber-500/20 text-amber-300 text-xs">
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10">
        <Button
          onClick={handleLogout}
          variant="ghost"
          className={`w-full ${collapsed ? 'px-0' : ''} text-white/70 hover:text-red-300 hover:bg-red-500/10 transition-colors group`}
        >
          <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
          {!collapsed && <span className="ml-3">Đăng Xuất</span>}
        </Button>
      </div>
    </div>
  );
}