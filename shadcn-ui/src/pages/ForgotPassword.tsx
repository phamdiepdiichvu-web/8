import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputWithIcon } from '@/components/ui/input-with-icon';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Mail, ArrowLeft, Scissors, CheckCircle, RotateCcw } from 'lucide-react';
import { authAPI } from '@/lib/auth';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await authAPI.forgotPassword(email);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã có lỗi xảy ra');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSuccess(false);
    setEmail('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-float top-10 left-10"></div>
        <div className="absolute w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-float top-20 right-10" style={{animationDelay: '2s'}}></div>
        <div className="absolute w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl animate-float bottom-10 left-1/2" style={{animationDelay: '4s'}}></div>
      </div>

      {/* Back to Login */}
      <Link 
        to="/login" 
        className="absolute top-6 left-6 z-20 text-white/80 hover:text-amber-300 transition-all duration-300 flex items-center space-x-2 group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span>Về Đăng Nhập</span>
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
          <CardTitle className="text-2xl font-bold text-white">
            {success ? 'Email Đã Được Gửi' : 'Quên Mật Khẩu'}
          </CardTitle>
          <CardDescription className="text-white/70">
            {success 
              ? 'Vui lòng kiểm tra email để đặt lại mật khẩu'
              : 'Nhập email để nhận link đặt lại mật khẩu'
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {success ? (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center animate-pulse">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              
              <div className="space-y-4">
                <Alert className="bg-green-500/10 border-green-500/30 text-green-300">
                  <CheckCircle className="w-4 h-4" />
                  <AlertDescription>
                    Đã gửi email đặt lại mật khẩu đến <strong>{email}</strong>
                  </AlertDescription>
                </Alert>
                
                <div className="text-white/70 text-sm space-y-2">
                  <p>• Kiểm tra hộp thư đến và thư rác</p>
                  <p>• Link sẽ hết hạn sau 15 phút</p>
                  <p>• Nếu không nhận được email, thử lại sau 1 phút</p>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={handleReset}
                  variant="outline"
                  className="w-full glass-effect text-white hover:bg-white/20 border-white/30"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Gửi Lại Email
                </Button>
                
                <Link to="/login">
                  <Button className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white border-0">
                    Về Trang Đăng Nhập
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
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
                    placeholder="example@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="glass-effect text-white placeholder:text-white/50 border-white/20 focus:border-amber-400"
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white border-0 h-12 text-lg font-semibold animate-glow hover-lift"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Đang gửi email...
                    </>
                  ) : (
                    'Gửi Link Đặt Lại'
                  )}
                </Button>
              </form>

              <div className="text-center">
                <span className="text-white/70">Nhớ mật khẩu? </span>
                <Link 
                  to="/login" 
                  className="text-amber-300 hover:text-amber-200 font-semibold transition-colors hover:underline"
                >
                  Đăng nhập ngay
                </Link>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}