import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { LocalStorage } from 'quasar';
import { authAPI, type LoginRequest } from 'src/services/api';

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
  // Дополнительные поля для совместимости с UI
  name?: string;
  dormitory?: string;
  room?: string;
}

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null);
  const isAuthenticated = ref(false);
  const isLoading = ref(false);

  // Getters
  const isAdmin = computed(() => user.value?.role === 'admin');
  const isSupervisor = computed(() => user.value?.role === 'supervisor');
  const isStudent = computed(() => user.value?.role === 'student');
  const canManageRollCall = computed(() => isAdmin.value || isSupervisor.value);

  // Actions
  const login = async (username: string, password: string): Promise<boolean> => {
    isLoading.value = true;
    try {
      const credentials: LoginRequest = { username, password };
      const response = await authAPI.login(credentials);

      if (response.user && response.tokens) {
        // Преобразуем данные пользователя для совместимости с UI
        const userData: User = {
          ...response.user,
          name: response.user.firstName
            ? `${response.user.firstName} ${response.user.lastName || ''}`.trim()
            : response.user.username,
        };

        user.value = userData;
        isAuthenticated.value = true;

        // Сохраняем в LocalStorage
        LocalStorage.set('user', userData);
        LocalStorage.set('isAuthenticated', true);
        LocalStorage.set('accessToken', response.tokens.accessToken);
        LocalStorage.set('refreshToken', response.tokens.refreshToken);

        return true;
      }

      return false;
    } catch (error: unknown) {
      console.error('Login error:', error);
      throw error; // Пробрасываем ошибку для обработки в UI
    } finally {
      isLoading.value = false;
    }
  };

  const logout = async () => {
    try {
      // Вызываем API для выхода из системы
      await authAPI.logout();
    } catch (error) {
      console.warn('Ошибка при выходе из системы:', error);
    } finally {
      // Очищаем состояние независимо от результата API запроса
      user.value = null;
      isAuthenticated.value = false;

      // Очищаем LocalStorage
      LocalStorage.remove('user');
      LocalStorage.remove('isAuthenticated');
      LocalStorage.remove('accessToken');
      LocalStorage.remove('refreshToken');
    }
  };

  const initializeAuth = async () => {
    // Восстанавливаем состояние из LocalStorage
    const savedUser = LocalStorage.getItem('user');
    const savedAuth = LocalStorage.getItem('isAuthenticated');
    const accessToken = LocalStorage.getItem('accessToken');

    if (savedUser && savedAuth && accessToken) {
      user.value = savedUser as User;
      isAuthenticated.value = savedAuth as boolean;

      // Проверяем актуальность токена, пытаясь получить текущего пользователя
      try {
        const currentUser = await authAPI.getCurrentUser();
        const userData: User = {
          ...currentUser,
          name: currentUser.firstName
            ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim()
            : currentUser.username,
        };

        user.value = userData;
        LocalStorage.set('user', userData);
      } catch {
        // Если токен невалиден, очищаем данные
        console.warn('Токен недействителен, очищаем сессию');
        await logout();
      }
    }
  };

  // Регистрация пользователя
  const register = async (
    contact: string,
    code: string,
    username: string,
    password: string,
  ): Promise<boolean> => {
    isLoading.value = true;
    try {
      const response = await authAPI.completeRegistration({
        contact,
        code,
        username,
        password,
      });

      if (response.user && response.tokens) {
        const userData: User = {
          ...response.user,
          name: response.user.firstName
            ? `${response.user.firstName} ${response.user.lastName || ''}`.trim()
            : response.user.username,
        };

        user.value = userData;
        isAuthenticated.value = true;

        // Сохраняем в LocalStorage
        LocalStorage.set('user', userData);
        LocalStorage.set('isAuthenticated', true);
        LocalStorage.set('accessToken', response.tokens.accessToken);
        LocalStorage.set('refreshToken', response.tokens.refreshToken);

        return true;
      }

      return false;
    } catch (error: unknown) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      isLoading.value = false;
    }
  };

  // Обновление данных пользователя
  const updateUserData = async (): Promise<void> => {
    try {
      const currentUser = await authAPI.getCurrentUser();
      const userData: User = {
        ...currentUser,
        name: currentUser.firstName
          ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim()
          : currentUser.username,
      };

      user.value = userData;
      LocalStorage.set('user', userData);
    } catch (error) {
      console.error('Ошибка обновления данных пользователя:', error);
      throw error;
    }
  };

  return {
    // State
    user,
    isAuthenticated,
    isLoading,

    // Getters
    isAdmin,
    isSupervisor,
    isStudent,
    canManageRollCall,

    // Actions
    login,
    logout,
    register,
    initializeAuth,
    updateUserData,
  };
});
