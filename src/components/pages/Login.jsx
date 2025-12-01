// import { useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { LogIn } from 'lucide-react';
// import { useAuth } from '@contexts/AuthContext';
// import { Button, Loading } from '@components/common';
// import { APP_NAME, ROUTES } from '@config/constants';

// const Login = () => {
//   const { isAuthenticated, isLoading, login } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (isAuthenticated) {
//       navigate(ROUTES.DASHBOARD);
//     }
//   }, [isAuthenticated, navigate]);

//   const handleLogin = async () => {
//     try {
//       await login();
//     } catch (error) {
//       console.error('Login failed:', error);
//     }
//   };

//   if (isLoading) {
//     return <Loading fullScreen text="Loading..." />;
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 px-4">
//       <div className="max-w-md w-full">
//         {/* Logo & Title */}
//         <div className="text-center mb-8">
//           <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl shadow-lg mb-4">
//             <span className="text-white font-bold text-2xl">T</span>
//           </div>
//           <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
//             Welcome to {APP_NAME}
//           </h1>
//           <p className="text-gray-600 dark:text-gray-400">
//             Manage your projects and tasks efficiently
//           </p>
//         </div>

//         {/* Login Card */}
//         <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
//           <div className="space-y-6">
//             <div className="text-center">
//               <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
//                 Sign in to continue
//               </h2>
//               <p className="text-sm text-gray-600 dark:text-gray-400">
//                 Use your Keycloak account to login
//               </p>
//             </div>

//             <Button
//               onClick={handleLogin}
//               variant="primary"
//               size="lg"
//               fullWidth
//               leftIcon={<LogIn className="w-5 h-5" />}
//             >
//               Sign in with Keycloak
//             </Button>

//             <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
//               <div className="text-center text-sm text-gray-600 dark:text-gray-400">
//                 <p className="mb-2">Demo Accounts:</p>
//                 <div className="space-y-1 text-xs">
//                   <p>Admin: admin / admin123</p>
//                   <p>Manager: manager / manager123</p>
//                   <p>Member: developer1 / dev123</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="text-center mt-8 text-sm text-gray-600 dark:text-gray-400">
//           <p>© 2024 {APP_NAME}. All rights reserved.</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;

// .........

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { Card } from '@components/common';
import { Lock, User, LogIn, Shield, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { APP_NAME, ROUTES } from '@config/constants';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD);
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error('Please enter username and password');
      return;
    }

    setIsLoading(true);

    try {
      await login(username, password);
      toast.success('Login successful!');
      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      toast.error('Invalid credentials. Please try again.');
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = async (user, pass, roleName) => {
    setUsername(user);
    setPassword(pass);
    setIsLoading(true);

    try {
      await login(user, pass);
      toast.success(`Logged in as ${roleName}!`);
      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      toast.error('Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl shadow-lg mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to {APP_NAME}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Sign in to manage your projects and tasks
          </p>
        </div>

        {/* Login Card */}
        <Card className="p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all"
                  placeholder="Enter your username"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all"
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-gray-800 text-gray-500">
                {/* Quick Login (Demo) */}
              </span>
            </div>
          </div>

          {/* Demo Accounts */}
          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              {/* Demo Accounts: */}
            </p>

            {/* Admin */}
            {/* <button
              onClick={() => quickLogin('admin', 'admin123', 'Admin')}
              disabled={isLoading}
              className="w-full text-left px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-red-900 dark:text-red-100">Admin</p>
                  <p className="text-xs text-red-600 dark:text-red-400">Full system access</p>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  admin / admin123
                </div>
              </div>
            </button> */}

            {/* Manager */}
            {/* <button
              onClick={() => quickLogin('manager', 'manager123', 'Manager')}
              disabled={isLoading}
              className="w-full text-left px-4 py-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100">Manager</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400">Project management access</p>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  manager / manager123
                </div>
              </div>
            </button> */}

            {/* Developer */}
            {/* <button
              onClick={() => quickLogin('developer', 'dev123', 'Developer')}
              disabled={isLoading}
              className="w-full text-left px-4 py-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-green-900 dark:text-green-100">Developer</p>
                  <p className="text-xs text-green-600 dark:text-green-400">Task management access</p>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  developer / dev123
                </div>
              </div>
            </button> */}

            {/* Viewer */}
            {/* <button
              onClick={() => quickLogin('viewer', 'viewer123', 'Viewer')}
              disabled={isLoading}
              className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">Viewer</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Read-only access</p>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  viewer / viewer123
                </div>
              </div>
            </button> */}
          </div>
        </Card>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          © 2024 {APP_NAME}. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;