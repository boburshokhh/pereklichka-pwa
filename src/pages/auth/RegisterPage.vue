<template>
  <div class="register-page">
    <!-- Header -->
    <div class="register-header">
      <div class="header-content">
        <div class="logo-section">
          <q-icon name="home" size="32px" color="primary" class="logo-icon" />
          <h1 class="app-title">Регистрация</h1>
        </div>
        <p class="welcome-subtitle">
          Шаг {{ currentStep || 1 }} из 3: {{ stepTitles[(currentStep || 1) - 1] || '' }}
        </p>
      </div>
    </div>

    <!-- Progress Bar -->
    <div class="progress-container">
      <q-linear-progress
        :value="(currentStep || 1) / 3"
        color="primary"
        size="4px"
        class="progress-bar"
      />
    </div>

    <!-- Registration Forms -->
    <div class="register-form-container">
      <!-- Step 1: Contact Input -->
      <div v-if="currentStep === 1" class="step-container">
        <q-form @submit="onRequestCode" class="register-form">
          <div class="input-group">
            <q-input
              v-model="contactForm.contact"
              placeholder="Email или номер телефона"
              outlined
              :rules="[
                (val) => !!val || 'Поле обязательно для заполнения',
                (val) => validateContact(val) || 'Неверный формат email или телефона',
              ]"
              :disable="isLoading"
              autocomplete="email"
              class="modern-input"
            >
              <template v-slot:prepend>
                <q-icon name="contact_mail" color="grey-6" />
              </template>
            </q-input>
          </div>

          <q-btn
            type="submit"
            label="Отправить код"
            color="primary"
            size="lg"
            :loading="isLoading"
            :disable="!contactForm.contact"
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
            Код подтверждения отправлен на: <strong>{{ contact }}</strong>
          </p>
        </div>

        <q-form @submit="onVerifyCode" class="register-form">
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
            label="Изменить контакт"
            no-caps
            @click="goToStep(1)"
            class="secondary-btn"
          />
        </q-form>
      </div>

      <!-- Step 3: Account Creation -->
      <div v-if="currentStep === 3" class="step-container">
        <div class="step-info">
          <p class="step-description">Создайте свой аккаунт</p>
        </div>

        <q-form @submit="onCompleteRegistration" class="register-form">
          <!-- Username Input -->
          <div class="input-group">
            <q-input
              v-model="accountForm.username"
              placeholder="Логин"
              outlined
              :rules="[
                (val) => !!val || 'Поле обязательно для заполнения',
                (val) => val.length >= 3 || 'Логин должен содержать минимум 3 символа',
                (val) =>
                  /^[a-zA-Z0-9_-]+$/.test(val) ||
                  'Логин может содержать только буквы, цифры, _ и -',
              ]"
              :disable="isLoading"
              autocomplete="username"
              class="modern-input"
              @blur="checkUsername"
            >
              <template v-slot:prepend>
                <q-icon name="person" color="grey-6" />
              </template>
              <template v-slot:append>
                <q-icon
                  v-if="usernameStatus === 'available'"
                  name="check_circle"
                  color="positive"
                />
                <q-icon v-else-if="usernameStatus === 'taken'" name="error" color="negative" />
                <q-spinner v-else-if="usernameStatus === 'checking'" size="20px" />
              </template>
            </q-input>
            <div v-if="usernameMessage" class="username-message" :class="usernameStatus">
              {{ usernameMessage }}
            </div>
          </div>

          <!-- Password Input -->
          <div class="input-group">
            <q-input
              v-model="accountForm.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Пароль"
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

          <!-- Confirm Password Input -->
          <div class="input-group">
            <q-input
              v-model="accountForm.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Подтвердите пароль"
              outlined
              :rules="[
                (val) => !!val || 'Поле обязательно для заполнения',
                (val) => val === accountForm.password || 'Пароли не совпадают',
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
            label="Создать аккаунт"
            color="primary"
            size="lg"
            :loading="isLoading"
            :disable="!isFormValid"
            class="submit-btn"
            no-caps
          >
            <template v-slot:loading>
              <q-spinner-hourglass class="on-left" />
              Создание аккаунта...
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
          <p class="login-text">Уже есть аккаунт?</p>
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
import { ref, computed, watchEffect } from 'vue';
import { useRegistration } from 'src/composables/useAuth';

// Composables
const {
  isLoading,
  currentStep,
  contact,
  requestRegistrationCode,
  verifyRegistrationCode,
  checkUsernameAvailability,
  completeRegistration,
} = useRegistration();

// Step titles
const stepTitles = ['Введите контакт', 'Подтвердите код', 'Создайте аккаунт'];

// Form data
const contactForm = ref({
  contact: '',
});

const codeForm = ref({
  code: '',
});

const accountForm = ref({
  username: '',
  password: '',
  confirmPassword: '',
});

// UI state
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const usernameStatus = ref<'available' | 'taken' | 'checking' | null>(null);
const usernameMessage = ref('');

// Computed
const isFormValid = computed(() => {
  return (
    accountForm.value.username &&
    accountForm.value.password &&
    accountForm.value.confirmPassword &&
    accountForm.value.password === accountForm.value.confirmPassword &&
    accountForm.value.password.length >= 6 &&
    usernameStatus.value === 'available'
  );
});

// Methods
const validateContact = (contact: string): boolean => {
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Phone validation (простая проверка)
  const phoneRegex = /^[+]?[1-9][\d]{0,15}$/;

  return emailRegex.test(contact) || phoneRegex.test(contact);
};

const onRequestCode = async () => {
  const success = await requestRegistrationCode(contactForm.value.contact);
  if (success) {
    // currentStep automatically updated by composable
  }
};

const onVerifyCode = async () => {
  const success = await verifyRegistrationCode(codeForm.value.code);
  if (success) {
    // currentStep automatically updated by composable
  }
};

const onCompleteRegistration = async () => {
  const success = await completeRegistration(
    codeForm.value.code,
    accountForm.value.username,
    accountForm.value.password,
  );
  if (success) {
    // Redirect to dashboard handled by composable
  }
};

const goToStep = (step: number) => {
  currentStep.value = step;
};

const checkUsername = async () => {
  if (!accountForm.value.username || accountForm.value.username.length < 3) {
    usernameStatus.value = null;
    usernameMessage.value = '';
    return;
  }

  usernameStatus.value = 'checking';
  usernameMessage.value = 'Проверка доступности...';

  try {
    const available = await checkUsernameAvailability(accountForm.value.username);
    if (available) {
      usernameStatus.value = 'available';
      usernameMessage.value = 'Логин доступен';
    } else {
      usernameStatus.value = 'taken';
      usernameMessage.value = 'Логин уже занят';
    }
  } catch {
    usernameStatus.value = 'taken';
    usernameMessage.value = 'Ошибка проверки логина';
  }
};

// Reset username check when username changes
watchEffect(() => {
  if (accountForm.value.username) {
    usernameStatus.value = null;
    usernameMessage.value = '';
  }
});
</script>

<style lang="scss" scoped>
.register-page {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 20px;
}

.register-header {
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
        font-size: 24px;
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

.register-form-container {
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

.register-form {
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

    .username-message {
      font-size: 12px;
      margin-top: 4px;
      padding-left: 12px;

      &.available {
        color: #4caf50;
      }

      &.taken {
        color: #f44336;
      }

      &.checking {
        color: #ff9800;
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
  .register-page {
    padding: 16px;
  }

  .register-header {
    margin-bottom: 16px;

    .header-content {
      .logo-section {
        .app-title {
          font-size: 20px;
        }
      }
    }
  }

  .progress-container {
    margin-bottom: 24px;
  }
}
</style>
