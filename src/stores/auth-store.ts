import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { LocalStorage } from 'quasar';

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'supervisor' | 'student';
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
      // Симуляция API запроса
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Демо пользователи
      const demoUsers: User[] = [
        {
          id: '1',
          name: 'Администратор',
          role: 'admin',
        },
        {
          id: '2',
          name: 'Комендант Иван Петров',
          role: 'supervisor',
          dormitory: 'Общежитие №1',
        },
        {
          id: '3',
          name: 'Студент Алексей Сидоров',
          role: 'student',
          dormitory: 'Общежитие №1',
          room: '205',
        },
      ];

      const foundUser = demoUsers.find(
        (u) =>
          u.name.toLowerCase().includes(username.toLowerCase()) ||
          (username === 'admin' && u.role === 'admin') ||
          (username === 'supervisor' && u.role === 'supervisor') ||
          (username === 'student' && u.role === 'student'),
      );

      if (foundUser && password === '123456') {
        user.value = foundUser;
        isAuthenticated.value = true;

        // Сохраняем в LocalStorage
        LocalStorage.set('user', foundUser);
        LocalStorage.set('isAuthenticated', true);

        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const logout = () => {
    user.value = null;
    isAuthenticated.value = false;

    // Очищаем LocalStorage
    LocalStorage.remove('user');
    LocalStorage.remove('isAuthenticated');
  };

  const initializeAuth = () => {
    // Восстанавливаем состояние из LocalStorage
    const savedUser = LocalStorage.getItem('user');
    const savedAuth = LocalStorage.getItem('isAuthenticated');

    if (savedUser && savedAuth) {
      user.value = savedUser as User;
      isAuthenticated.value = savedAuth as boolean;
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
    initializeAuth,
  };
});
