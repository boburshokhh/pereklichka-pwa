import { defineRouter } from '#q-app/wrappers';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';
import routes from './routes';

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(process.env.VUE_ROUTER_BASE),
  });

  // Navigation guards
  Router.beforeEach(async (to, from, next) => {
    // Import stores dynamically to avoid circular dependencies
    const { useAuthStore } = await import('src/stores/auth-store');
    const authStore = useAuthStore();

    try {
      // Initialize auth state from localStorage and validate tokens
      await authStore.initializeAuth();
    } catch (error) {
      console.warn('Error initializing auth:', error);
      // Continue with navigation even if auth initialization fails
    }

    const requiresAuth = to.meta.requiresAuth !== false; // Default to true
    const requiredRoles = to.meta.roles as string[] | undefined;

    if (requiresAuth) {
      if (!authStore.isAuthenticated) {
        // Redirect to login if not authenticated
        next('/auth/login');
        return;
      }

      if (requiredRoles && requiredRoles.length > 0) {
        if (!authStore.user || !requiredRoles.includes(authStore.user.role)) {
          // Redirect to dashboard if user doesn't have required role
          next('/');
          return;
        }
      }
    } else {
      // If trying to access auth pages while authenticated, redirect to dashboard
      if (
        (to.name === 'login' || to.name === 'register' || to.name === 'forgot-password') &&
        authStore.isAuthenticated
      ) {
        next('/');
        return;
      }
    }

    next();
  });

  return Router;
});
