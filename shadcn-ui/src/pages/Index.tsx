import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Sparkles, TrendingUp, Zap, Globe, Shield, Rocket, Scissors, Users, Clock, Star, Calendar, LogIn, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { tokenManager } from '@/lib/auth';

export default function Index() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentMetric, setCurrentMetric] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  const metrics = [
    { value: '99.9%', label: 'Khách Hài Lòng', icon: Shield, color: 'from-green-400 to-emerald-500' },
    { value: '2.3K+', label: 'Khách Hàng', icon: Globe, color: 'from-blue-400 to-cyan-500' },
    { value: '15 phút', label: 'Thời Gian Chờ', icon: Clock, color: 'from-purple-400 to-pink-500' },
    { value: '500+', label: 'Lượt Cắt/Tháng', icon: TrendingUp, color: 'from-amber-400 to-yellow-500' }
  ];

  const services = [
    { name: 'Cắt Tóc Nam', price: '150K', icon: Scissors },
    { name: 'Gội Đầu Massage', price: '80K', icon: Sparkles },
    { name: 'Nhuộm Tóc', price: '300K', icon: Star },
    { name: 'Tạo Kiểu', price: '200K', icon: Zap }
  ];

  useEffect(() => {
    setIsVisible(true);
    setIsAuthenticated(tokenManager.isAuthenticated());
    
    const interval = setInterval(() => {
      setCurrentMetric((prev) => (prev + 1) % metrics.length);
    }, 3000);

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 relative overflow-hidden">
      {/* Interactive Background */}
      <div className="absolute inset-0 opacity-40">
        <div 
          className="absolute w-96 h-96 bg-amber-500 rounded-full mix-blend-multiply filter blur-xl animate-float"
          style={{
            left: `${20 + mousePosition.x * 0.02}%`,
            top: `${10 + mousePosition.y * 0.01}%`,
          }}
        ></div>
        <div 
          className="absolute w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl animate-float"
          style={{
            right: `${15 + mousePosition.x * 0.015}%`,
            top: `${20 + mousePosition.y * 0.008}%`,
            animationDelay: '2s'
          }}
        ></div>
        <div 
          className="absolute w-96 h-96 bg-orange-500 rounded-full mix-blend-multiply filter blur-xl animate-float"
          style={{
            left: `${50 + mousePosition.x * 0.01}%`,
            bottom: `${-5 + mousePosition.y * 0.005}%`,
            animationDelay: '4s'
          }}
        ></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 glass-effect-strong sticky top-0">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 group">
              <div className="relative">
                <Scissors className="w-8 h-8 text-amber-400 group-hover:rotate-12 transition-transform duration-300" />
                <div className="absolute inset-0 w-8 h-8 bg-amber-400 rounded-full opacity-20 animate-ping group-hover:animate-pulse"></div>
              </div>
              <span className="text-3xl font-bold gradient-text">
                LuxBer
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="text-white/80 hover:text-amber-300 transition-all duration-300 hover:scale-105 relative group">
                    Bảng Điều Khiển
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-400 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                  <Link to="/data" className="text-white/80 hover:text-amber-300 transition-all duration-300 hover:scale-105 relative group">
                    Quản Lý Dữ Liệu
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-400 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-white/80 hover:text-amber-300 transition-all duration-300 hover:scale-105 relative group flex items-center">
                    <LogIn className="w-4 h-4 mr-2" />
                    Đăng Nhập
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-400 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                  <Link to="/register" className="text-white/80 hover:text-amber-300 transition-all duration-300 hover:scale-105 relative group flex items-center">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Đăng Ký
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-400 group-hover:w-full transition-all duration-300"></span>
                  </Link>
                </>
              )}
              <Button className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 animate-pulse-glow hover-lift">
                Đặt Lịch Ngay
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div ref={heroRef} className="relative z-10 container mx-auto px-6 pt-20 pb-32">
        <div className={`text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <Badge className="mb-6 glass-effect text-amber-300 border-amber-500/30 hover:bg-amber-500/20 transition-all duration-300 animate-shimmer">
            <Rocket className="w-4 h-4 mr-2 animate-bounce" />
            Salon Cắt Tóc Cao Cấp #1 Việt Nam
          </Badge>
          
          <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight">
            <span className="block bg-gradient-to-r from-white via-amber-200 to-yellow-200 bg-clip-text text-transparent">
              Phong Cách
            </span>
            <span className="block gradient-text animate-shimmer">
              Đẳng Cấp
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-4xl mx-auto leading-relaxed animate-fade-in-up">
            Trải nghiệm dịch vụ cắt tóc chuyên nghiệp với công nghệ hiện đại. 
            Đội ngũ thợ cắt tóc tay nghề cao mang đến cho bạn phong cách hoàn hảo nhất.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="lg" className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 text-lg px-8 py-4 group hover-lift animate-glow">
                  Vào Bảng Điều Khiển
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
                </Button>
              </Link>
            ) : (
              <Link to="/register">
                <Button size="lg" className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 text-lg px-8 py-4 group hover-lift animate-glow">
                  Đăng Ký Miễn Phí
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
                </Button>
              </Link>
            )}
            <Button size="lg" variant="outline" className="glass-effect text-white hover:bg-white/20 text-lg px-8 py-4 hover-lift">
              Xem Video Giới Thiệu
            </Button>
          </div>
        </div>

        {/* Animated Metrics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card 
                key={index} 
                className={`glass-effect hover:glass-effect-strong transition-all duration-500 hover-lift group cursor-pointer ${
                  currentMetric === index ? 'ring-2 ring-amber-400 scale-105 animate-pulse-glow' : ''
                }`}
              >
                <CardContent className="p-6 text-center">
                  <div className={`w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-r ${metric.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-white mb-1 group-hover:scale-110 transition-transform duration-300">
                    {metric.value}
                  </div>
                  <div className="text-white/60 text-sm">{metric.label}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Services Section */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12 gradient-text">
            Dịch Vụ Chuyên Nghiệp
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card key={index} className="glass-effect hover:glass-effect-strong hover-lift group cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">{service.name}</h3>
                    <p className="text-amber-300 text-xl font-bold">{service.price}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Authentication CTA */}
        {!isAuthenticated && (
          <div className="mb-20">
            <Card className="glass-effect-strong p-8 rounded-3xl hover-lift">
              <div className="text-center">
                <h2 className="text-4xl font-bold text-white mb-4 gradient-text">
                  Trải Nghiệm Đầy Đủ
                </h2>
                <p className="text-white/70 text-lg mb-8">
                  Đăng ký tài khoản để truy cập bảng điều khiển và quản lý đặt lịch
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/login">
                    <Button size="lg" variant="outline" className="glass-effect text-white border-white/30 hover:bg-white/20 text-lg px-8 py-4 hover-lift">
                      <LogIn className="w-5 h-5 mr-2" />
                      Đăng Nhập
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="lg" className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 text-lg px-8 py-4 hover-lift animate-glow">
                      <UserPlus className="w-5 h-5 mr-2" />
                      Tạo Tài Khoản Miễn Phí
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Dashboard Preview */}
        <div className="relative">
          <Card className="glass-effect-strong p-8 rounded-3xl hover-lift">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-white mb-4 gradient-text">
                Bảng Điều Khiển Quản Lý
              </h2>
              <p className="text-white/70 text-lg">Theo dõi hoạt động salon với giao diện hiện đại</p>
            </div>
            
            {/* Mock Dashboard Preview */}
            <div className="bg-gradient-to-br from-slate-800/50 to-amber-900/50 rounded-2xl p-6 border border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 animate-shimmer opacity-20"></div>
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-effect rounded-xl p-4 hover-lift group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/80">Khách Hàng Hôm Nay</span>
                    <Users className="w-5 h-5 text-green-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="text-3xl font-bold text-white group-hover:text-green-400 transition-colors">47</div>
                  <div className="text-green-400 text-sm">+23.5% so với tuần trước</div>
                </div>
                
                <div className="glass-effect rounded-xl p-4 hover-lift group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/80">Doanh Thu</span>
                    <Zap className="w-5 h-5 text-yellow-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="text-3xl font-bold text-white group-hover:text-yellow-400 transition-colors">8.9M VND</div>
                  <div className="text-yellow-400 text-sm">+18.2% so với tháng trước</div>
                </div>
                
                <div className="glass-effect rounded-xl p-4 hover-lift group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/80">Đánh Giá</span>
                    <Star className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="text-3xl font-bold text-white group-hover:text-amber-400 transition-colors">4.9/5</div>
                  <div className="text-amber-400 text-sm">Từ 234 đánh giá</div>
                </div>
              </div>
              
              {/* Animated Progress Bar */}
              <div className="mt-6 relative z-10">
                <div className="flex justify-between text-white/70 text-sm mb-2">
                  <span>Tỷ Lệ Đặt Lịch Thành Công</span>
                  <span>Real-time</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-400 to-yellow-400 h-3 rounded-full animate-pulse relative" style={{width: '85%'}}>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center mt-8">
              {isAuthenticated ? (
                <Link to="/dashboard">
                  <Button size="lg" className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 hover-lift animate-glow group">
                    Vào Bảng Điều Khiển
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button size="lg" className="bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 hover-lift animate-glow group">
                    Đăng Nhập Để Khám Phá
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
                  </Button>
                </Link>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 glass-effect border-t border-white/20">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center text-white/60">
            <p>&copy; 2024 LuxBer. Salon cắt tóc cao cấp với công nghệ tiên tiến.</p>
            <div className="flex justify-center space-x-6 mt-4">
              <span className="hover:text-amber-300 transition-colors cursor-pointer">Về Chúng Tôi</span>
              <span className="hover:text-amber-300 transition-colors cursor-pointer">Liên Hệ</span>
              <span className="hover:text-amber-300 transition-colors cursor-pointer">Chính Sách</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}