<template>
  <div class="login-page">
    <!-- Header -->
    <div class="login-header">
      <div class="header-content">
        <div class="logo-section">
          <q-icon name="home" size="32px" color="primary" class="logo-icon" />
          <h1 class="app-title">Перекличка Общежития</h1>
        </div>
        <p class="welcome-subtitle">Войдите в систему для продолжения</p>
      </div>
    </div>

    <!-- Login Form -->
    <div class="login-form-container">
      <q-form @submit="onSubmit" class="login-form">
        <!-- Username Input -->
        <div class="input-group">
          <q-input
            v-model="loginForm.username"
            placeholder="Логин или имя пользователя"
            outlined
            :rules="[(val) => !!val || 'Поле обязательно для заполнения']"
            :disable="isLoading"
            autocomplete="username"
            class="modern-input"
          >
            <template v-slot:prepend>
              <q-icon name="person" color="grey-6" />
            </template>
          </q-input>
        </div>

        <!-- Password Input -->
        <div class="input-group">
          <q-input
            v-model="loginForm.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Пароль"
            outlined
            :rules="[(val) => !!val || 'Поле обязательно для заполнения']"
            :disable="isLoading"
            autocomplete="current-password"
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

        <!-- Remember Me -->
        <div class="remember-section">
          <q-checkbox
            v-model="loginForm.rememberMe"
            label="Запомнить меня"
            :disable="isLoading"
            color="primary"
          />
          <q-btn
            flat
            color="primary"
            label="Забыли пароль?"
            no-caps
            size="sm"
            @click="$router.push('/auth/forgot-password')"
          />
        </div>

        <!-- Login Button -->
        <q-btn
          type="submit"
          label="Войти"
          color="primary"
          size="lg"
          :loading="isLoading"
          :disable="!loginForm.username || !loginForm.password"
          class="login-btn"
          no-caps
        >
          <template v-slot:loading>
            <q-spinner-hourglass class="on-left" />
            Вход в систему...
          </template>
        </q-btn>

        <!-- Demo Users -->
        <div class="demo-section">
          <div class="demo-header">
            <q-icon name="info" color="info" size="16px" />
            <span class="demo-title">Демо-доступы</span>
          </div>

          <div class="demo-users">
            <div
              v-for="user in demoUsers"
              :key="user.role"
              class="demo-user-item"
              @click="fillDemoUser(user)"
            >
              <q-item clickable v-ripple class="demo-item">
                <q-item-section avatar>
                  <q-avatar :color="user.color" text-color="white" size="28px">
                    <q-icon :name="user.icon" size="14px" />
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-medium text-body2 demo-user-name">{{
                    user.name
                  }}</q-item-label>
                  <q-item-label caption class="text-caption demo-user-desc">{{
                    user.description
                  }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn
                    flat
                    round
                    dense
                    icon="login"
                    color="primary"
                    size="sm"
                    @click.stop="fillDemoUser(user)"
                  />
                </q-item-section>
              </q-item>
            </div>
          </div>

          <div class="demo-password">
            Пароль для всех демо-пользователей: <strong>123456</strong>
          </div>
        </div>

        <!-- Registration Link -->
        <div class="registration-section">
          <q-separator />
          <div class="registration-content">
            <p class="registration-text">Нет аккаунта?</p>
            <q-btn
              flat
              color="primary"
              label="Зарегистрироваться"
              no-caps
              @click="$router.push('/auth/register')"
              class="registration-btn"
            />
          </div>
        </div>
      </q-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuth } from 'src/composables/useAuth';

// Composables
const { login, isLoading } = useAuth();

// State
const loginForm = ref({
  username: '',
  password: '',
  rememberMe: false,
});

const showPassword = ref(false);

// Demo users data
const demoUsers = [
  {
    role: 'admin',
    name: 'Администратор',
    description: 'Полный доступ к системе',
    username: 'admin',
    icon: 'admin_panel_settings',
    color: 'red',
  },
  {
    role: 'supervisor',
    name: 'Комендант',
    description: 'Управление перекличкой',
    username: 'supervisor',
    icon: 'supervisor_account',
    color: 'blue',
  },
  {
    role: 'student',
    name: 'Студент',
    description: 'Просмотр своего статуса',
    username: 'student',
    icon: 'school',
    color: 'green',
  },
];

// Methods
const onSubmit = async () => {
  await login(loginForm.value.username, loginForm.value.password);
};

interface DemoUser {
  role: string;
  name: string;
  description: string;
  username: string;
  icon: string;
  color: string;
}

const fillDemoUser = (user: DemoUser) => {
  loginForm.value.username = user.username;
  loginForm.value.password = '123456';
};

// Lifecycle
onMounted(() => {
  // Auto-fill demo user if in development
  if (process.env.NODE_ENV === 'development') {
    loginForm.value.username = 'admin';
    loginForm.value.password = '123456';
  }
});
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;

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

.login-form-container {
  width: 100%;
  max-width: 400px;
}

.login-form {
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

  .remember-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    .q-checkbox {
      .q-checkbox__inner {
        color: #1976d2;
      }
    }

    .q-btn {
      font-size: 14px;
      font-weight: 500;
      color: #1976d2;
    }
  }

  .login-btn {
    width: 100%;
    height: 48px;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 32px;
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

  .login-btn {
    background: #1976d2;
    color: white;
    font-weight: 500;
    height: 48px;
    border-radius: 8px;
    font-size: 16px;
    text-transform: none;
    letter-spacing: 0.5px;

    &:hover {
      background: #1565c0;
    }

    &:disabled {
      background: #e0e0e0;
      color: #9e9e9e;
    }
  }

  .demo-section {
    border-top: 1px solid #f0f0f0;
    padding-top: 24px;

    .demo-header {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;

      .demo-title {
        font-size: 14px;
        font-weight: 500;
        color: #424242;
        margin-left: 8px;
      }
    }

    .demo-users {
      .demo-item {
        border-radius: 8px;
        margin-bottom: 8px;
        border: 1px solid #f0f0f0;

        &:hover {
          background: #f8f9fa;
          border-color: #e0e0e0;
        }

        .q-item__section {
          padding: 12px 16px;
        }

        .demo-user-name {
          color: #424242;
          font-weight: 500;
        }

        .demo-user-desc {
          color: #757575;
        }
      }
    }

    .demo-password {
      text-align: center;
      font-size: 12px;
      color: #757575;
      margin-top: 16px;
      padding: 12px;
      background: #f8f9fa;
      border-radius: 6px;

      strong {
        color: #424242;
      }
    }
  }

  .registration-section {
    margin-top: 24px;
    padding-top: 24px;

    .registration-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-top: 16px;

      .registration-text {
        margin: 0;
        color: #757575;
        font-size: 14px;
      }

      .registration-btn {
        font-size: 14px;
        font-weight: 500;
        color: #1976d2;
      }
    }
  }
}

// Responsive adjustments
@media (max-width: 480px) {
  .login-page {
    padding: 16px;
  }

  .login-header {
    margin-bottom: 32px;

    .header-content {
      .logo-section {
        .app-title {
          font-size: 20px;
        }
      }
    }
  }

  .login-form-container {
    max-width: 100%;
  }
}
</style>
