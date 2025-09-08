<template>
  <div class="forgot-password-page">
    <!-- Header -->
    <div class="forgot-password-header">
      <div class="header-content">
        <div class="logo-section">
          <q-icon name="lock_reset" size="32px" color="primary" class="logo-icon" />
          <h1 class="app-title">Восстановление пароля</h1>
        </div>
        <p class="welcome-subtitle">
          Шаг {{ currentStep || 1 }} из 3: {{ stepTitles[(currentStep || 1) - 1] || '' }}
        </p>
      </div>
    </div>

    <!-- Progress Bar -->
    <div class="progress-container">
      <q-linear-progress :value="(currentStep || 1) / 3" color="primary" size="4px" class="progress-bar" />
    </div>

    <!-- Reset Forms -->
    <div class="forgot-password-form-container">
      <!-- Step 1: Email Input -->
      <div v-if="currentStep === 1" class="step-container">
        <div class="step-info">
          <p class="step-description">Введите ваш email для получения кода восстановления пароля</p>
        </div>

        <q-form @submit="onRequestReset" class="forgot-password-form">
          <div class="input-group">
            <q-input
              v-model="emailForm.email"
              type="email"
              placeholder="Email"
              outlined
              :rules="[
                (val) => !!val || 'Поле обязательно для заполнения',
                (val) => validateEmail(val) || 'Неверный формат email',
              ]"
              :disable="isLoading"
              autocomplete="email"
              class="modern-input"
            >
              <template v-slot:prepend>
                <q-icon name="email" color="grey-6" />
              </template>
            </q-input>
          </div>

          <q-btn
            type="submit"
            label="Отправить код"
            color="primary"
            size="lg"
            :loading="isLoading"
            :disable="!emailForm.email"
            class="submit-btn"
            no-caps
          >
            <template v-slot:loading>
              <q-spinner-hourglass class="on-left" />
              Отправка кода...
            </template>
          </q-btn>
        </q-form>
      </div>

      <!-- Step 2: Code Verification -->
      <div v-if="currentStep === 2" class="step-container">
        <div class="step-info">
          <p class="step-description">
            Код восстановления отправлен на: <strong>{{ email }}</strong>
          </p>
        </div>

        <q-form @submit="onVerifyCode" class="forgot-password-form">
          <div class="input-group">
            <q-input
              v-model="codeForm.code"
              placeholder="Введите код подтверждения"
              outlined
              :rules="[
                (val) => !!val || 'Поле обязательно для заполнения',
                (val) => val.length >= 4 || 'Код должен содержать минимум 4 символа',
              ]"
              :disable="isLoading"
              autocomplete="one-time-code"
              class="modern-input"
              maxlength="10"
            >
              <template v-slot:prepend>
                <q-icon name="vpn_key" color="grey-6" />
              </template>
            </q-input>
          </div>

          <q-btn
            type="submit"
            label="Подтвердить код"
            color="primary"
            size="lg"
            :loading="isLoading"
            :disable="!codeForm.code"
            class="submit-btn"
            no-caps
          >
            <template v-slot:loading>
              <q-spinner-hourglass class="on-left" />
              Проверка кода...
            </template>
          </q-btn>

          <q-btn
            flat
            color="grey-6"
            label="Изменить email"
            no-caps
            @click="goToStep(1)"
            class="secondary-btn"
          />
        </q-form>
      </div>

      <!-- Step 3: New Password -->
      <div v-if="currentStep === 3" class="step-container">
        <div class="step-info">
          <p class="step-description">Введите новый пароль для вашего аккаунта</p>
        </div>

        <q-form @submit="onSetNewPassword" class="forgot-password-form">
          <!-- New Password Input -->
          <div class="input-group">
            <q-input
              v-model="passwordForm.newPassword"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Новый пароль"
              outlined
              :rules="[
                (val) => !!val || 'Поле обязательно для заполнения',
                (val) => val.length >= 6 || 'Пароль должен содержать минимум 6 символов',
              ]"
              :disable="isLoading"
              autocomplete="new-password"
              class="modern-input"
            >
              <template v-slot:prepend>
                <q-icon name="lock" color="grey-6" />
              </template>
              <template v-slot:append>
                <q-btn
                  :icon="showPassword ? 'visibility_off' : 'visibility'"
                  flat
                  round
                  dense
                  @click="showPassword = !showPassword"
                  tabindex="-1"
                  color="grey-6"
                />
              </template>
            </q-input>
          </div>

          <!-- Confirm New Password Input -->
          <div class="input-group">
            <q-input
              v-model="passwordForm.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Подтвердите новый пароль"
              outlined
              :rules="[
                (val) => !!val || 'Поле обязательно для заполнения',
                (val) => val === passwordForm.newPassword || 'Пароли не совпадают',
              ]"
              :disable="isLoading"
              autocomplete="new-password"
              class="modern-input"
            >
              <template v-slot:prepend>
                <q-icon name="lock" color="grey-6" />
              </template>
              <template v-slot:append>
                <q-btn
                  :icon="showConfirmPassword ? 'visibility_off' : 'visibility'"
                  flat
                  round
                  dense
                  @click="showConfirmPassword = !showConfirmPassword"
                  tabindex="-1"
                  color="grey-6"
                />
              </template>
            </q-input>
          </div>

          <q-btn
            type="submit"
            label="Сохранить пароль"
            color="primary"
            size="lg"
            :loading="isLoading"
            :disable="!isFormValid"
            class="submit-btn"
            no-caps
          >
            <template v-slot:loading>
              <q-spinner-hourglass class="on-left" />
              Сохранение пароля...
            </template>
          </q-btn>

          <q-btn
            flat
            color="grey-6"
            label="Назад"
            no-caps
            @click="goToStep(2)"
            class="secondary-btn"
          />
        </q-form>
      </div>

      <!-- Back to Login -->
      <div class="login-link">
        <q-separator />
        <div class="login-content">
          <p class="login-text">Вспомнили пароль?</p>
          <q-btn
            flat
            color="primary"
            label="Войти"
            no-caps
            @click="$router.push('/auth/login')"
            class="login-btn"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { usePasswordReset } from 'src/composables/useAuth';

// Composables
const { isLoading, currentStep, email, requestPasswordReset, verifyResetCode, setNewPassword } =
  usePasswordReset();

// Step titles
const stepTitles = ['Введите email', 'Подтвердите код', 'Новый пароль'];

// Form data
const emailForm = ref({
  email: '',
});

const codeForm = ref({
  code: '',
});

const passwordForm = ref({
  newPassword: '',
  confirmPassword: '',
});

// UI state
const showPassword = ref(false);
const showConfirmPassword = ref(false);

// Computed
const isFormValid = computed(() => {
  return (
    passwordForm.value.newPassword &&
    passwordForm.value.confirmPassword &&
    passwordForm.value.newPassword === passwordForm.value.confirmPassword &&
    passwordForm.value.newPassword.length >= 6
  );
});

// Methods
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const onRequestReset = async () => {
  const success = await requestPasswordReset(emailForm.value.email);
  if (success) {
    // currentStep automatically updated by composable
  }
};

const onVerifyCode = async () => {
  const success = await verifyResetCode(codeForm.value.code);
  if (success) {
    // currentStep automatically updated by composable
  }
};

const onSetNewPassword = async () => {
  const success = await setNewPassword(codeForm.value.code, passwordForm.value.newPassword);
  if (success) {
    // Redirect to login handled by composable
  }
};

const goToStep = (step: number) => {
  currentStep.value = step;
};
</script>

<style lang="scss" scoped>
.forgot-password-page {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 20px;
}

.forgot-password-header {
  text-align: center;
  margin-bottom: 20px;
  width: 100%;
  max-width: 400px;

  .header-content {
    .logo-section {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;

      .logo-icon {
        margin-right: 12px;
      }

      .app-title {
        font-size: 22px;
        font-weight: 600;
        color: #1976d2;
        margin: 0;
        line-height: 1.2;
      }
    }

    .welcome-subtitle {
      font-size: 16px;
      color: #757575;
      margin: 0;
      font-weight: 400;
    }
  }
}

.progress-container {
  width: 100%;
  max-width: 400px;
  margin-bottom: 32px;

  .progress-bar {
    border-radius: 2px;
  }
}

.forgot-password-form-container {
  width: 100%;
  max-width: 400px;
}

.step-container {
  .step-info {
    margin-bottom: 24px;
    text-align: center;

    .step-description {
      font-size: 14px;
      color: #757575;
      margin: 0;
      line-height: 1.4;
    }
  }
}

.forgot-password-form {
  .input-group {
    margin-bottom: 20px;

    .modern-input {
      .q-field__control {
        border-radius: 8px;
        height: 48px;
        border: 1px solid #e0e0e0;
        background: #fafafa;

        &:hover {
          border-color: #1976d2;
        }

        &.q-field--focused {
          border-color: #1976d2;
          background: white;
        }

        .q-field__prepend {
          padding-left: 12px;
        }

        .q-field__append {
          padding-right: 12px;
        }
      }

      .q-field__native {
        padding: 12px;
        font-size: 16px;
        color: #424242;

        &::placeholder {
          color: #9e9e9e;
        }
      }
    }
  }

  .submit-btn {
    width: 100%;
    height: 48px;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
    background: #1976d2;
    color: white;

    &:hover {
      background: #1565c0;
    }

    &:disabled {
      background: #e0e0e0;
      color: #999999;
    }
  }

  .secondary-btn {
    width: 100%;
    height: 40px;
    border-radius: 8px;
    font-size: 14px;
    color: #757575;
    margin-bottom: 16px;
  }
}

.login-link {
  margin-top: 24px;
  padding-top: 24px;

  .login-content {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 16px;

    .login-text {
      margin: 0;
      color: #757575;
      font-size: 14px;
    }

    .login-btn {
      font-size: 14px;
      font-weight: 500;
      color: #1976d2;
    }
  }
}

// Responsive adjustments
@media (max-width: 480px) {
  .forgot-password-page {
    padding: 16px;
  }

  .forgot-password-header {
    margin-bottom: 16px;

    .header-content {
      .logo-section {
        .app-title {
          font-size: 18px;
        }
      }
    }
  }

  .progress-container {
    margin-bottom: 24px;
  }
}
</style>
