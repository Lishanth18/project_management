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


import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { Button, Input, Card } from '@components/common';
import { Lock, User } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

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
      navigate('/dashboard');
    } catch (error) {
      toast.error('Invalid credentials. Please try again.');
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = async (user, pass) => {
    setUsername(user);
    setPassword(pass);
    setIsLoading(true);
    
    try {
      await login(user, pass);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to Project Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your projects and tasks efficiently
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter username"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Demo Accounts:
          </p>
          <div className="space-y-2">
            <button
              onClick={() => quickLogin('admin', 'admin123')}
              className="w-full text-left px-3 py-2 text-sm bg-white dark:bg-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors"
              disabled={isLoading}
            >
              <span className="font-medium">Admin:</span> admin / admin123
            </button>
            <button
              onClick={() => quickLogin('manager', 'manager123')}
              className="w-full text-left px-3 py-2 text-sm bg-white dark:bg-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors"
              disabled={isLoading}
            >
              <span className="font-medium">Manager:</span> manager / manager123
            </button>
            <button
              onClick={() => quickLogin('developer', 'dev123')}
              className="w-full text-left px-3 py-2 text-sm bg-white dark:bg-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors"
              disabled={isLoading}
            >
              <span className="font-medium">Developer:</span> developer / dev123
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          © 2024 Project Management. All rights reserved.
        </p>
      </Card>
    </div>
  );
};

export default Login;