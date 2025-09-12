import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputWithIcon } from '@/components/ui/input-with-icon';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Mail, Lock, User, Phone, Eye, EyeOff, Scissors, ArrowLeft, CheckCircle } from 'lucide-react';
import { authAPI, tokenManager, RegisterData } from '@/lib/auth';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<RegisterData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!acceptTerms) {
      setError('Vui lòng đồng ý với điều khoản sử dụng');
      setIsLoading(false);
      return;
    }

    try {
      const response = await authAPI.register(formData);
      setSuccess(true);
      
      // Auto login after successful registration
      setTimeout(() => {
        tokenManager.setToken(response.token);
        tokenManager.setUser(response.user);
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra');
    } finally {
      setIsLoading(false);
    }
  };

  const updateFormData = (field: keyof RegisterData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute w-96 h-96 bg-green-500 rounded-full mix-blend-multiply filter blur-xl animate-float top-10 left-10"></div>
          <div className="absolute w-96 h-96 bg-emerald-500 rounded-full mix-blend-multiply filter blur-xl animate-float top-20 right-10" style={{animationDelay: '2s'}}></div>
        </div>

        <Card className="w-full max-w-md glass-effect-strong border-white/20 relative z-10 text-center">
          <CardContent className="p-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center animate-pulse">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">Đăng Ký Thành Công!</h2>
            <p className="text-white/70 mb-6">
              Tài khoản của bạn đã được tạo thành công. Đang chuyển hướng đến trang chủ...
            </p>
            <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
              <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full animate-pulse" style={{width: '100%'}}></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute w-96 h-96 bg-amber-500 rounded-full mix-blend-multiply filter blur-xl animate-float top-10 left-10"></div>
        <div className="absolute w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl animate-float top-20 right-10" style={{animationDelay: '2s'}}></div>
        <div className="absolute w-96 h-96 bg-orange-500 rounded-full mix-blend-multiply filter blur-xl animate-float bottom-10 left-1/2" style={{animationDelay: '4s'}}></div>
      </div>

      {/* Back to Home */}
      <Link 
        to="/" 
        className="absolute top-6 left-6 z-20 text-white/80 hover:text-amber-300 transition-all duration-300 flex items-center space-x-2 group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span>Về Trang Chủ</span>
      </Link>

      <Card className="w-full max-w-md glass-effect-strong border-white/20 relative z-10 hover-lift">
        <CardHeader className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="relative">
              <Scissors className="w-10 h-10 text-amber-400 animate-pulse" />
              <div className="absolute inset-0 w-10 h-10 bg-amber-400 rounded-full opacity-20 animate-ping"></div>
            </div>
            <span className="text-3xl font-bold gradient-text">LuxBer</span>
          </div>
          <CardTitle className="text-2xl font-bold text-white">Đăng Ký</CardTitle>
          <CardDescription className="text-white/70">
            Tạo tài khoản mới để trải nghiệm dịch vụ cao cấp
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <Alert className="bg-red-500/10 border-red-500/30 text-red-300">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white/90">Họ và tên</Label>
              <InputWithIcon
                id="name"
                type="text"
                icon={User}
                placeholder="Nguyễn Văn A"
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                className="glass-effect text-white placeholder:text-white/50 border-white/20 focus:border-amber-400"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/90">Email</Label>
              <InputWithIcon
                id="email"
                type="email"
                icon={Mail}
                placeholder="example@email.com"
                value={formData.email}
                onChange={(e) => updateFormData('email', e.target.value)}
                className="glass-effect text-white placeholder:text-white/50 border-white/20 focus:border-amber-400"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-white/90">Số điện thoại (tùy chọn)</Label>
              <InputWithIcon
                id="phone"
                type="tel"
                icon={Phone}
                placeholder="0123456789"
                value={formData.phone}
                onChange={(e) => updateFormData('phone', e.target.value)}
                className="glass-effect text-white placeholder:text-white/50 border-white/20 focus:border-amber-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/90">Mật khẩu</Label>
              <div className="relative">
                <InputWithIcon
                  id="password"
                  type={showPassword ? "text" : "password"}
                  icon={Lock}
                  placeholder="Ít nhất 6 ký tự"
                  value={formData.password}
                  onChange={(e) => updateFormData('password', e.target.value)}
                  className="glass-effect text-white placeholder:text-white/50 border-white/20 focus:border-amber-400 pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-amber-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-white/90">Xác nhận mật khẩu</Label>
              <div className="relative">
                <InputWithIcon
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  icon={Lock}
                  placeholder="Nhập lại mật khẩu"
                  value={formData.confirmPassword}
                  onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                  className="glass-effect text-white placeholder:text-white/50 border-white/20 focus:border-amber-400 pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-amber-300 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="terms" 
                checked={acceptTerms}
                onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                className="border-white/30 data-[state=checked]:bg-amber-500"
              />
              <Label htmlFor="terms" className="text-sm text-white/70 cursor-pointer">
                Tôi đồng ý với{' '}
                <Link to="/terms" className="text-amber-300 hover:underline">
                  điều khoản sử dụng
                </Link>
                {' '}và{' '}
                <Link to="/privacy" className="text-amber-300 hover:underline">
                  chính sách bảo mật
                </Link>
              </Label>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 h-12 text-lg font-semibold animate-glow hover-lift"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Đang tạo tài khoản...
                </>
              ) : (
                'Tạo Tài Khoản'
              )}
            </Button>
          </form>

          <div className="text-center">
            <span className="text-white/70">Đã có tài khoản? </span>
            <Link 
              to="/login" 
              className="text-amber-300 hover:text-amber-200 font-semibold transition-colors hover:underline"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}