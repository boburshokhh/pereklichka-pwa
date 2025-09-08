import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  // Auth routes (no layout)
  {
    path: '/auth',
    children: [
      {
        path: 'login',
        name: 'login',
        component: () => import('pages/auth/LoginPage.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('pages/auth/RegisterPage.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'forgot-password',
        name: 'forgot-password',
        component: () => import('pages/auth/ForgotPasswordPage.vue'),
        meta: { requiresAuth: false },
      },
    ],
  },

  // Main app routes (with layout)
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('pages/DashboardPage.vue'),
      },
      {
        path: 'roll-call',
        name: 'roll-call',
        component: () => import('pages/RollCallPage.vue'),
        meta: { roles: ['admin', 'supervisor'] },
      },
      {
        path: 'students',
        name: 'students',
        component: () => import('pages/StudentsPage.vue'),
        meta: { roles: ['admin', 'supervisor'] },
      },
      {
        path: 'supervisor-dashboard',
        name: 'supervisor-dashboard',
        component: () => import('pages/SupervisorDashboardPage.vue'),
        meta: { roles: ['supervisor'] },
      },
      {
        path: 'supervisor-students',
        name: 'supervisor-students',
        component: () => import('pages/SupervisorStudentsPage.vue'),
        meta: { roles: ['supervisor'] },
      },
      {
        path: 'reports',
        name: 'reports',
        component: () => import('pages/ReportsPage.vue'),
        meta: { roles: ['admin', 'supervisor'] },
      },
      {
        path: 'history',
        name: 'history',
        component: () => import('pages/HistoryPage.vue'),
        meta: { roles: ['admin', 'supervisor'] },
      },
      {
        path: 'my-status',
        name: 'my-status',
        component: () => import('pages/MyStatusPage.vue'),
        meta: { roles: ['student'] },
      },
      {
        path: 'my-room',
        name: 'my-room',
        component: () => import('pages/MyRoomPage.vue'),
        meta: { roles: ['student'] },
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
