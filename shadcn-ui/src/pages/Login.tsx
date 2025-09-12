import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputWithIcon } from '@/components/ui/input-with-icon';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Mail, Lock, Eye, EyeOff, Scissors, ArrowLeft } from 'lucide-react';
import { authAPI, tokenManager, LoginCredentials } from '@/lib/auth';

export default function Login() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await authAPI.login(credentials);
      tokenManager.setToken(response.token);
      tokenManager.setUser(response.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra');
    } finally {
      setIsLoading(false);
    }
  };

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
          <CardTitle className="text-2xl font-bold text-white">Đăng Nhập</CardTitle>
          <CardDescription className="text-white/70">
            Chào mừng bạn trở lại! Vui lòng đăng nhập để tiếp tục.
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
              <Label htmlFor="email" className="text-white/90">Email</Label>
              <InputWithIcon
                id="email"
                type="email"
                icon={Mail}
                placeholder="admin@luxber.com"
                value={credentials.email}
                onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                className="glass-effect text-white placeholder:text-white/50 border-white/20 focus:border-amber-400"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/90">Mật khẩu</Label>
              <div className="relative">
                <InputWithIcon
                  id="password"
                  type={showPassword ? "text" : "password"}
                  icon={Lock}
                  placeholder="admin123"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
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

            <div className="flex items-center justify-between">
              <Link 
                to="/forgot-password" 
                className="text-sm text-amber-300 hover:text-amber-200 transition-colors hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0 h-12 text-lg font-semibold animate-glow hover-lift"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Đang đăng nhập...
                </>
              ) : (
                'Đăng Nhập'
              )}
            </Button>
          </form>

          <div className="text-center">
            <span className="text-white/70">Chưa có tài khoản? </span>
            <Link 
              to="/register" 
              className="text-amber-300 hover:text-amber-200 font-semibold transition-colors hover:underline"
            >
              Đăng ký ngay
            </Link>
          </div>

          {/* Demo Credentials */}
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <p className="text-white/60 text-sm mb-2">Demo credentials:</p>
            <p className="text-amber-300 text-sm">Email: admin@luxber.com</p>
            <p className="text-amber-300 text-sm">Password: admin123</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}