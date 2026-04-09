import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Store, 
  ArrowLeft, 
  Mail, 
  Lock, 
  User, 
  Phone,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from 'react-i18next';

interface PinLoginProps {
  onLogin: (pin: string) => boolean;
  onRegister: (userData: {
    name: string;
    email: string;
    phone: string;
    pin: string;
  }) => boolean;
  onResetPassword: (email: string) => boolean;
}

type ViewType = 'pin' | 'login' | 'register' | 'forgot';

export function PinLogin({ onLogin, onRegister, onResetPassword }: PinLoginProps) {
  const { t } = useTranslation();
  const [view, setView] = useState<ViewType>('pin');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerPin, setRegisterPin] = useState('');
  const [registerConfirmPin, setRegisterConfirmPin] = useState('');
  const [resetEmail, setResetEmail] = useState('');

  // Keyboard support for PIN
  useEffect(() => {
    if (view !== 'pin') return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setPin(prev => {
          if (prev.length < 6) {
            const newPin = prev + e.key;
            if (newPin.length === 4 || newPin.length === 6) {
              setTimeout(() => handlePinSubmit(newPin), 100);
            }
            return newPin;
          }
          return prev;
        });
      } else if (e.key === 'Backspace') {
        setPin(prev => prev.slice(0, -1));
        setError('');
      } else if (e.key === 'Escape') {
        setPin('');
        setError('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view]);

  const handlePinSubmit = useCallback((pinValue: string) => {
    if (pinValue.length < 4) {
      setError(t('auth.invalidPin'));
      return;
    }
    
    const success = onLogin(pinValue);
    if (!success) {
      setError(t('auth.invalidPin'));
      setPin('');
    }
  }, [onLogin, t]);

  const handleNumberClick = (num: string) => {
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      setError('');
      if (newPin.length === 4 || newPin.length === 6) {
        setTimeout(() => handlePinSubmit(newPin), 100);
      }
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!loginEmail || !loginPassword) {
      setError('Por favor complete todos los campos');
      return;
    }
    
    const success = onLogin(loginPassword);
    if (!success) {
      setError(t('auth.invalidPin'));
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!registerName || !registerEmail || !registerPin) {
      setError('Por favor complete todos los campos');
      return;
    }
    
    if (registerPin !== registerConfirmPin) {
      setError(t('auth.passwordsDontMatch'));
      return;
    }
    
    if (registerPin.length < 4) {
      setError('El PIN debe tener al menos 4 dígitos');
      return;
    }
    
    const success = onRegister({
      name: registerName,
      email: registerEmail,
      phone: registerPhone,
      pin: registerPin,
    });
    
    if (success) {
      setSuccess(t('auth.registerSuccess'));
      setTimeout(() => {
        setView('pin');
        setSuccess('');
      }, 2000);
    } else {
      setError(t('auth.emailExists'));
    }
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!resetEmail) {
      setError('Por favor ingrese su correo');
      return;
    }
    
    const success = onResetPassword(resetEmail);
    if (success) {
      setSuccess('Se han enviado las instrucciones a su correo');
      setTimeout(() => {
        setView('pin');
        setSuccess('');
        setResetEmail('');
      }, 2000);
    } else {
      setError('No se encontró una cuenta con ese correo');
    }
  };

  const switchView = (newView: ViewType) => {
    setView(newView);
    setError('');
    setSuccess('');
    setPin('');
  };

  const renderPinDots = () => {
    return (
      <div className="flex gap-3 justify-center mb-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            className={`w-4 h-4 rounded-full transition-all duration-200 ${
              i < pin.length 
                ? 'bg-primary-600 scale-110' 
                : 'bg-gray-200 border-2 border-gray-300'
            }`}
            initial={false}
            animate={{ 
              scale: i < pin.length ? 1.1 : 1,
              backgroundColor: i < pin.length ? '#2563eb' : '#e5e7eb'
            }}
          />
        ))}
      </div>
    );
  };

  const renderNumpad = () => {
    const numbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    
    return (
      <div className="grid grid-cols-3 gap-3">
        {numbers.map((num) => (
          <motion.button
            key={num}
            type="button"
            onClick={() => handleNumberClick(num)}
            className="w-16 h-16 rounded-2xl bg-white border-2 border-gray-200 text-2xl font-semibold text-gray-700 shadow-sm hover:border-primary-400 hover:bg-primary-50 transition-all active:scale-95"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
          >
            {num}
          </motion.button>
        ))}
        <motion.button
          type="button"
          onClick={handleClear}
          className="w-16 h-16 rounded-2xl bg-gray-100 text-gray-600 font-medium hover:bg-gray-200 transition-all active:scale-95"
          whileTap={{ scale: 0.95 }}
        >
          C
        </motion.button>
        <motion.button
          type="button"
          onClick={() => handleNumberClick('0')}
          className="w-16 h-16 rounded-2xl bg-white border-2 border-gray-200 text-2xl font-semibold text-gray-700 shadow-sm hover:border-primary-400 hover:bg-primary-50 transition-all active:scale-95"
          whileTap={{ scale: 0.95 }}
        >
          0
        </motion.button>
        <motion.button
          type="button"
          onClick={handleBackspace}
          className="w-16 h-16 rounded-2xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all active:scale-95 flex items-center justify-center"
          whileTap={{ scale: 0.95 }}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
          </svg>
        </motion.button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <motion.div 
          className="text-center mb-8"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-xl shadow-primary-500/30 mb-4">
            <Store className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{t('app.name')}</h1>
          <p className="text-gray-500 mt-1">{t('app.tagline')}</p>
        </motion.div>

        {/* Main Card */}
        <motion.div
          className="bg-white rounded-3xl shadow-2xl shadow-gray-200/50 overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <AnimatePresence mode="wait">
            {view === 'pin' && (
              <motion.div
                key="pin"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">{t('auth.enterPin')}</h2>
                  <p className="text-sm text-gray-500 mt-1">Use el teclado o el teclado numérico</p>
                </div>

                {renderPinDots()}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 text-red-500 text-sm mb-4 justify-center"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </motion.div>
                )}

                <div className="flex justify-center mb-6">
                  {renderNumpad()}
                </div>

                <div className="flex gap-3 justify-center">
                  <button
                    type="button"
                    onClick={() => switchView('login')}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    {t('auth.login')}
                  </button>
                  <span className="text-gray-300">|</span>
                  <button
                    type="button"
                    onClick={() => switchView('forgot')}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    {t('auth.forgotPassword')}
                  </button>
                  <span className="text-gray-300">|</span>
                  <button
                    type="button"
                    onClick={() => switchView('register')}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    {t('auth.createAccount')}
                  </button>
                </div>
              </motion.div>
            )}

            {view === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <button
                  type="button"
                  onClick={() => switchView('pin')}
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t('auth.backToLogin')}
                </button>

                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">{t('auth.welcomeBack')}</h2>
                  <p className="text-sm text-gray-500 mt-1">{t('auth.enterCredentials')}</p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="email"
                      placeholder={t('auth.email')}
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="password"
                      placeholder={t('auth.password')}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-2 text-red-500 text-sm"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {error}
                    </motion.div>
                  )}

                  <Button type="submit" className="w-full h-12">
                    {t('auth.login')}
                  </Button>
                </form>
              </motion.div>
            )}

            {view === 'register' && (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <button
                  type="button"
                  onClick={() => switchView('pin')}
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t('auth.backToLogin')}
                </button>

                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">{t('auth.createAccount')}</h2>
                  <p className="text-sm text-gray-500 mt-1">Complete sus datos para registrarse</p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="text"
                      placeholder={t('auth.fullName')}
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      className="pl-10 h-11"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="email"
                      placeholder={t('auth.email')}
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      className="pl-10 h-11"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="tel"
                      placeholder={t('auth.phone')}
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      className="pl-10 h-11"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="password"
                      placeholder={t('auth.password')}
                      value={registerPin}
                      onChange={(e) => setRegisterPin(e.target.value)}
                      className="pl-10 h-11"
                    />
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="password"
                      placeholder={t('auth.confirmPassword')}
                      value={registerConfirmPin}
                      onChange={(e) => setRegisterConfirmPin(e.target.value)}
                      className="pl-10 h-11"
                    />
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-2 text-red-500 text-sm"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {error}
                    </motion.div>
                  )}

                  {success && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-2 text-green-500 text-sm"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {success}
                    </motion.div>
                  )}

                  <Button type="submit" className="w-full h-11">
                    {t('auth.register')}
                  </Button>
                </form>
              </motion.div>
            )}

            {view === 'forgot' && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8"
              >
                <button
                  type="button"
                  onClick={() => switchView('pin')}
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t('auth.backToLogin')}
                </button>

                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">{t('auth.resetPassword')}</h2>
                  <p className="text-sm text-gray-500 mt-1">{t('auth.resetInstructions')}</p>
                </div>

                <form onSubmit={handleResetSubmit} className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="email"
                      placeholder={t('auth.email')}
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-2 text-red-500 text-sm"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {error}
                    </motion.div>
                  )}

                  {success && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-2 text-green-500 text-sm"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {success}
                    </motion.div>
                  )}

                  <Button type="submit" className="w-full h-12">
                    {t('auth.sendResetLink')}
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-gray-400 text-sm mt-6"
        >
          © 2024 Ventapro POS. {t('common.version')} 1.0
        </motion.p>
      </motion.div>
    </div>
  );
}
