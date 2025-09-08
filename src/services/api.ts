import axios, {
  type AxiosInstance,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from 'axios';
import { LocalStorage } from 'quasar';
import { Notify } from 'quasar';

// Интерфейсы для API ответов
export interface ApiResponse<T = unknown> {
  data?: T;
  message?: string;
  error?: string;
  tokens?: {
    accessToken: string;
    refreshToken: string;
  };
}

export interface User {
  id: number;
  username: string;
  contact: string;
  contactType: 'email' | 'phone';
  role: 'admin' | 'supervisor' | 'student';
  isVerified: boolean;
  createdAt: string;
  updatedAt?: string;
  avatarFileName?: string;
  firstName?: string;
  lastName?: string;
  middleName?: string;
  phone?: string;
  email?: string;
  studentId?: string;
  groupName?: string;
  course?: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
  isNewUser: boolean;
}

export interface RegisterRequest {
  contact: string;
  code: string;
  username: string;
  password: string;
}

export interface VerificationRequest {
  contact: string;
  code: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

// Определяем базовый URL для API
const getBaseURL = (): string => {
  // В production используем реальный домен
  if (process.env.NODE_ENV === 'production') {
    return 'https://api.dormitory.gubkin.uz/api';
  }

  // В development можно настроить локальный бэкенд
  return process.env.VUE_APP_API_URL || 'http://localhost:3000/api';
};

// Создаем экземпляр Axios
const api: AxiosInstance = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000, // 30 секунд
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерсептор для добавления токена к запросам
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = LocalStorage.getItem('accessToken') as string;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(new Error(error?.message || 'Request error'));
  },
);

// Интерсептор для обработки ответов и автоматического обновления токенов
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Если получили 401 ошибку и это не повторный запрос
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = LocalStorage.getItem('refreshToken') as string;
        if (refreshToken) {
          const response = await api.post('/auth/refresh', { refreshToken });
          const { tokens } = response.data;

          // Сохраняем новые токены
          LocalStorage.set('accessToken', tokens.accessToken);
          LocalStorage.set('refreshToken', tokens.refreshToken);

          // Повторяем оригинальный запрос с новым токеном
          originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
          return api(originalRequest);
        }
      } catch {
        // Если не удалось обновить токен, очищаем хранилище и перенаправляем на логин
        LocalStorage.remove('accessToken');
        LocalStorage.remove('refreshToken');
        LocalStorage.remove('user');

        // Показываем уведомление только если это не автоматический запрос
        if (!originalRequest.url?.includes('/auth/me')) {
          Notify.create({
            type: 'negative',
            message: 'Сессия истекла. Необходимо войти в систему заново.',
            position: 'top',
          });
        }

        // Перенаправляем на страницу входа
        window.location.href = '/auth/login';
        return Promise.reject(new Error('Authentication failed'));
      }
    }

    return Promise.reject(new Error(error?.message || 'Response error'));
  },
);

// API методы для авторизации
export const authAPI = {
  // Вход в систему
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    try {
      const response = await api.post<LoginResponse>('/auth/login', credentials);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка входа в систему';
      throw new Error(errorMessage);
    }
  },

  // Запрос кода для регистрации
  requestRegistration: async (contact: string): Promise<ApiResponse> => {
    try {
      const response = await api.post<ApiResponse>('/auth/register-request', { contact });
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка запроса кода регистрации';
      throw new Error(errorMessage);
    }
  },

  // Проверка кода регистрации
  verifyRegistrationCode: async (data: VerificationRequest): Promise<ApiResponse> => {
    try {
      const response = await api.post<ApiResponse>('/auth/verify-registration-code', data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка проверки кода';
      throw new Error(errorMessage);
    }
  },

  // Завершение регистрации
  completeRegistration: async (data: RegisterRequest): Promise<LoginResponse> => {
    try {
      const response = await api.post<LoginResponse>('/auth/register-verify', data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка регистрации';
      throw new Error(errorMessage);
    }
  },

  // Получение информации о текущем пользователе
  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await api.get<User>('/auth/me');
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка получения данных пользователя';
      throw new Error(errorMessage);
    }
  },

  // Обновление токена
  refreshToken: async (
    refreshToken: string,
  ): Promise<{ tokens: { accessToken: string; refreshToken: string } }> => {
    try {
      const response = await api.post('/auth/refresh', { refreshToken });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка обновления токена';
      throw new Error(errorMessage);
    }
  },

  // Выход из системы
  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Игнорируем ошибки при выходе, так как локальную очистку всё равно нужно делать
      console.warn('Ошибка при выходе из системы:', error);
    }
  },

  // Проверка доступности username
  checkUsername: async (username: string): Promise<{ available: boolean; message: string }> => {
    try {
      const response = await api.get<{ available: boolean; message: string }>(
        '/auth/check-username',
        {
          params: { username },
        },
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка проверки логина';
      throw new Error(errorMessage);
    }
  },

  // Запрос восстановления пароля
  forgotPassword: async (data: ForgotPasswordRequest): Promise<ApiResponse> => {
    try {
      const response = await api.post<ApiResponse>('/auth/forgot-password', data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка запроса восстановления пароля';
      throw new Error(errorMessage);
    }
  },

  // Проверка кода для сброса пароля
  verifyResetCode: async (data: VerificationRequest): Promise<ApiResponse> => {
    try {
      const response = await api.post<ApiResponse>('/auth/verify-reset-code', data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка проверки кода';
      throw new Error(errorMessage);
    }
  },

  // Установка нового пароля
  setNewPassword: async (data: ResetPasswordRequest): Promise<ApiResponse> => {
    try {
      const response = await api.post<ApiResponse>('/auth/set-new-password', data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка установки нового пароля';
      throw new Error(errorMessage);
    }
  },
};

// === SUPERVISOR API ===
export const supervisorAPI = {
  // Получение дашборда коменданта
  getSupervisorDashboard: async () => {
    try {
      const response = await api.get('/supervisor/dashboard');
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка получения дашборда';
      throw new Error(errorMessage);
    }
  },

  // Получение списка студентов ДПС
  getSupervisorStudents: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    course?: number;
    gender?: string;
  }) => {
    try {
      const response = await api.get('/supervisor/students', { params });
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка получения списка студентов';
      throw new Error(errorMessage);
    }
  },
};

// === ROLL CALL API ===
export const rollCallAPI = {
  // Получение/создание сегодняшней сессии переклички
  getTodaySession: async () => {
    try {
      const response = await api.get('/roll-call/sessions/today');
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка получения сессии переклички';
      throw new Error(errorMessage);
    }
  },

  // Получение списка студентов для переклички
  getSessionStudents: async (
    sessionId: string,
    params?: {
      search?: string;
      status?: string;
      page?: number;
      limit?: number;
    },
  ) => {
    try {
      const response = await api.get(`/roll-call/sessions/${sessionId}/students`, { params });
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка получения списка студентов';
      throw new Error(errorMessage);
    }
  },

  // Обновление статуса студента
  updateStudentStatus: async (recordId: string, status: string, notes?: string) => {
    try {
      const response = await api.put(`/roll-call/records/${recordId}/status`, { status, notes });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка обновления статуса';
      throw new Error(errorMessage);
    }
  },

  // Завершение переклички
  completeSession: async (sessionId: string, notes?: string) => {
    try {
      const response = await api.post(`/roll-call/sessions/${sessionId}/complete`, { notes });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка завершения переклички';
      throw new Error(errorMessage);
    }
  },

  // История переклички
  getHistory: async (params?: { page?: number; limit?: number }) => {
    try {
      const response = await api.get('/roll-call/sessions/history', { params });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка получения истории';
      throw new Error(errorMessage);
    }
  },

  // Статистика переклички
  getStatistics: async (period?: string) => {
    try {
      const response = await api.get('/roll-call/statistics', { params: { period } });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка получения статистики';
      throw new Error(errorMessage);
    }
  },

  // История посещаемости студента
  getMyAttendance: async (params?: { page?: number; limit?: number }) => {
    try {
      const response = await api.get('/roll-call/my-attendance', { params });
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка получения истории посещаемости';
      throw new Error(errorMessage);
    }
  },

  // Обзор для админа
  getAdminOverview: async (date?: string) => {
    try {
      const response = await api.get('/roll-call/admin/overview', { params: { date } });
      return response.data;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка получения обзора';
      throw new Error(errorMessage);
    }
  },
};

// === ROOM API ===
export const roomAPI = {
  // Получение информации о комнате студента
  getMyRoom: async () => {
    try {
      const response = await api.get('/beds/my-room');
      return response.data;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка получения информации о комнате';
      throw new Error(errorMessage);
    }
  },
};

export default api;
