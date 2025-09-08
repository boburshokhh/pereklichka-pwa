import { useAuthStore } from 'src/stores/auth-store';
import { authAPI } from 'src/services/api';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { ref } from 'vue';

export interface UseAuthReturn {
  // State
  user: ReturnType<typeof useAuthStore>['user'];
  isAuthenticated: ReturnType<typeof useAuthStore>['isAuthenticated'];
  isLoading: ReturnType<typeof useAuthStore>['isLoading'];

  // Getters
  isAdmin: ReturnType<typeof useAuthStore>['isAdmin'];
  isSupervisor: ReturnType<typeof useAuthStore>['isSupervisor'];
  isStudent: ReturnType<typeof useAuthStore>['isStudent'];
  canManageRollCall: ReturnType<typeof useAuthStore>['canManageRollCall'];

  // Actions
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (contact: string, code: string, username: string, password: string) => Promise<boolean>;
  initializeAuth: () => Promise<void>;
  updateUserData: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const authStore = useAuthStore();
  const router = useRouter();
  const $q = useQuasar();

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const success = await authStore.login(username, password);
      if (success) {
        $q.notify({
          type: 'positive',
          message: 'Вход выполнен успешно!',
          position: 'top',
        });
        await router.push('/');
      }
      return success;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка входа в систему';
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
      });
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authStore.logout();
      $q.notify({
        type: 'positive',
        message: 'Выход выполнен успешно',
        position: 'top',
      });
      await router.push('/auth/login');
    } catch (error: unknown) {
      console.error('Logout error:', error);
      // Всё равно перенаправляем на страницу входа
      await router.push('/auth/login');
    }
  };

  const register = async (
    contact: string,
    code: string,
    username: string,
    password: string,
  ): Promise<boolean> => {
    try {
      const success = await authStore.register(contact, code, username, password);
      if (success) {
        $q.notify({
          type: 'positive',
          message: 'Регистрация завершена успешно!',
          position: 'top',
        });
        await router.push('/');
      }
      return success;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка регистрации';
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
      });
      return false;
    }
  };

  return {
    // State
    user: authStore.user,
    isAuthenticated: authStore.isAuthenticated,
    isLoading: authStore.isLoading,

    // Getters
    isAdmin: authStore.isAdmin,
    isSupervisor: authStore.isSupervisor,
    isStudent: authStore.isStudent,
    canManageRollCall: authStore.canManageRollCall,

    // Actions
    login,
    logout,
    register,
    initializeAuth: authStore.initializeAuth,
    updateUserData: authStore.updateUserData,
  };
}

export interface UseRegistrationReturn {
  // State
  isLoading: ReturnType<typeof ref<boolean>>;
  currentStep: ReturnType<typeof ref<number>>;

  // Registration data
  contact: ReturnType<typeof ref<string>>;
  contactType: ReturnType<typeof ref<'email' | 'phone' | null>>;
  username: ReturnType<typeof ref<string>>;

  // Methods
  requestRegistrationCode: (contact: string) => Promise<boolean>;
  verifyRegistrationCode: (code: string) => Promise<boolean>;
  checkUsernameAvailability: (username: string) => Promise<boolean>;
  completeRegistration: (code: string, username: string, password: string) => Promise<boolean>;
  resetRegistration: () => void;
}

export function useRegistration(): UseRegistrationReturn {
  const $q = useQuasar();
  const { register } = useAuth();

  // State
  const isLoading = ref(false);
  const currentStep = ref(1);
  const contact = ref('');
  const contactType = ref<'email' | 'phone' | null>(null);
  const username = ref('');

  const requestRegistrationCode = async (contactValue: string): Promise<boolean> => {
    isLoading.value = true;
    try {
      const response = await authAPI.requestRegistration(contactValue);
      const responseData = response.data as {
        contact?: string;
        contactType?: 'email' | 'phone' | null;
      };
      contact.value = responseData?.contact || contactValue;
      contactType.value = responseData?.contactType || null;

      $q.notify({
        type: 'positive',
        message: 'Код подтверждения отправлен',
        position: 'top',
      });

      currentStep.value = 2;
      return true;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка отправки кода';
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const verifyRegistrationCode = async (code: string): Promise<boolean> => {
    isLoading.value = true;
    try {
      await authAPI.verifyRegistrationCode({
        contact: contact.value,
        code,
      });

      $q.notify({
        type: 'positive',
        message: 'Код подтвержден',
        position: 'top',
      });

      currentStep.value = 3;
      return true;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Неверный код';
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const checkUsernameAvailability = async (usernameValue: string): Promise<boolean> => {
    try {
      const response = await authAPI.checkUsername(usernameValue);
      return response.available;
    } catch (error: unknown) {
      console.error('Username check error:', error);
      return false;
    }
  };

  const completeRegistration = async (
    code: string,
    usernameValue: string,
    password: string,
  ): Promise<boolean> => {
    isLoading.value = true;
    try {
      const success = await register(contact.value, code, usernameValue, password);
      if (success) {
        resetRegistration();
      }
      return success;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка регистрации';
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const resetRegistration = () => {
    currentStep.value = 1;
    contact.value = '';
    contactType.value = null;
    username.value = '';
  };

  return {
    // State
    isLoading,
    currentStep,
    contact,
    contactType,
    username,

    // Methods
    requestRegistrationCode,
    verifyRegistrationCode,
    checkUsernameAvailability,
    completeRegistration,
    resetRegistration,
  };
}

export interface UsePasswordResetReturn {
  // State
  isLoading: ReturnType<typeof ref<boolean>>;
  currentStep: ReturnType<typeof ref<number>>;
  email: ReturnType<typeof ref<string>>;

  // Methods
  requestPasswordReset: (email: string) => Promise<boolean>;
  verifyResetCode: (code: string) => Promise<boolean>;
  setNewPassword: (code: string, newPassword: string) => Promise<boolean>;
  resetPasswordReset: () => void;
}

export function usePasswordReset(): UsePasswordResetReturn {
  const $q = useQuasar();
  const router = useRouter();

  // State
  const isLoading = ref(false);
  const currentStep = ref(1);
  const email = ref('');

  const requestPasswordReset = async (emailValue: string): Promise<boolean> => {
    isLoading.value = true;
    try {
      await authAPI.forgotPassword({ email: emailValue });
      email.value = emailValue;

      $q.notify({
        type: 'positive',
        message: 'Код подтверждения отправлен на ваш email',
        position: 'top',
      });

      currentStep.value = 2;
      return true;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка отправки кода';
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const verifyResetCode = async (code: string): Promise<boolean> => {
    isLoading.value = true;
    try {
      await authAPI.verifyResetCode({
        contact: email.value,
        code,
      });

      $q.notify({
        type: 'positive',
        message: 'Код подтвержден',
        position: 'top',
      });

      currentStep.value = 3;
      return true;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Неверный код';
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const setNewPassword = async (code: string, newPassword: string): Promise<boolean> => {
    isLoading.value = true;
    try {
      await authAPI.setNewPassword({
        email: email.value,
        code,
        newPassword,
      });

      $q.notify({
        type: 'positive',
        message: 'Пароль успешно изменен',
        position: 'top',
      });

      resetPasswordReset();
      await router.push('/auth/login');
      return true;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Ошибка установки нового пароля';
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
      });
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const resetPasswordReset = () => {
    currentStep.value = 1;
    email.value = '';
  };

  return {
    // State
    isLoading,
    currentStep,
    email,

    // Methods
    requestPasswordReset,
    verifyResetCode,
    setNewPassword,
    resetPasswordReset,
  };
}
