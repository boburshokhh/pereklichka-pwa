<template>
  <q-layout view="lHh Lpr lFf">
    <!-- Status Bar -->
    <div class="status-bar">
      <div class="row items-center q-gutter-sm">
        <span>{{ currentTime }}</span>
        <q-icon name="wifi" size="16px" />
        <q-icon name="battery_full" size="16px" />
      </div>
      <div class="row items-center q-gutter-sm">
        <q-chip
          :color="isOnline ? 'positive' : 'warning'"
          text-color="white"
          :icon="isOnline ? 'wifi' : 'wifi_off'"
          size="sm"
          class="modern-chip"
        >
          {{ isOnline ? 'Онлайн' : 'Офлайн' }}
        </q-chip>
      </div>
    </div>

    <!-- Header -->
    <q-header class="modern-header">
      <q-toolbar>
        <q-btn
          v-if="isAuthenticated"
          flat
          dense
          round
          icon="menu"
          aria-label="Меню"
          @click="toggleLeftDrawer"
          class="modern-btn"
          color="primary"
        />

        <q-toolbar-title class="text-weight-bold text-primary">
          <div class="row items-center no-wrap">
            <q-icon name="home" size="sm" class="q-mr-sm" color="primary" />
            <span>Перекличка ДПС</span>
          </div>
        </q-toolbar-title>

        <div v-if="isAuthenticated" class="row items-center q-gutter-sm">
          <!-- Online/Offline indicator -->

          <!-- User menu -->
          <q-btn flat round dense class="modern-btn">
            <q-avatar size="32px" color="primary" text-color="white" class="modern-avatar">
              {{ user?.name?.charAt(0) || 'U' }}
            </q-avatar>
            <q-menu class="modern-card">
              <q-list style="min-width: 200px">
                <q-item class="modern-list-item">
                  <q-item-section>
                    <q-item-label class="text-weight-bold">{{ user?.name }}</q-item-label>
                    <q-item-label caption>{{ getRoleLabel(user?.role) }}</q-item-label>
                  </q-item-section>
                </q-item>
                <q-separator />
                <q-item clickable @click="logout" class="modern-list-item">
                  <q-item-section avatar>
                    <q-icon name="logout" color="error" />
                  </q-item-section>
                  <q-item-section>Выйти</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </q-toolbar>
    </q-header>

    <!-- Left Drawer (Mobile Navigation) -->
    <q-drawer
      v-if="isAuthenticated"
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :width="280"
      :breakpoint="600"
      class="bg-white"
    >
      <q-scroll-area class="fit">
        <q-list>
          <!-- User Info -->
          <q-item class="modern-card q-ma-md">
            <q-item-section avatar>
              <q-avatar size="48px" color="primary" text-color="white" class="modern-avatar">
                {{ user?.name?.charAt(0) || 'U' }}
              </q-avatar>
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-weight-bold text-primary">{{ user?.name }}</q-item-label>
              <q-item-label caption class="text-grey-6">{{
                getRoleLabel(user?.role)
              }}</q-item-label>
              <q-item-label caption class="text-grey-6" v-if="user?.dormitory">
                {{ user.dormitory }}
              </q-item-label>
            </q-item-section>
          </q-item>

          <q-separator />

          <!-- Navigation Items -->
          <q-item-label header class="text-grey-8 q-pa-md">Навигация</q-item-label>

          <NavigationItem
            v-for="item in navigationItems"
            :key="item.label"
            :item="item"
            @click="leftDrawerOpen = false"
          />

          <!-- Quick Actions -->
          <q-separator class="q-my-md" />
          <q-item-label header class="text-grey-8 q-pa-md">Быстрые действия</q-item-label>

          <q-item
            v-if="canManageRollCall && !rollCallStore.currentSession"
            clickable
            @click="startQuickRollCall"
            class="modern-list-item q-mx-md"
          >
            <q-item-section avatar>
              <q-icon name="play_arrow" color="positive" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Начать перекличку</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            v-if="rollCallStore.currentSession"
            clickable
            @click="$router.push('/roll-call')"
            class="modern-list-item q-mx-md"
          >
            <q-item-section avatar>
              <q-icon name="timer" color="warning" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Продолжить перекличку</q-item-label>
              <q-item-label caption
                >{{ rollCallStore.completionPercentage }}% завершено</q-item-label
              >
            </q-item-section>
          </q-item>
        </q-list>
      </q-scroll-area>
    </q-drawer>

    <!-- Page Container -->
    <q-page-container>
      <q-page>
        <router-view />
      </q-page>
    </q-page-container>

    <!-- Bottom Navigation (Mobile) -->
    <q-footer v-if="isAuthenticated && $q.screen.lt.sm" class="modern-nav">
      <q-tabs
        v-model="activeTab"
        align="justify"
        narrow-indicator
        dense
        active-color="rgb(25, 118, 210)"
        indicator-color="primary"
      >
        <q-route-tab
          v-for="tab in bottomTabs"
          :key="tab.name"
          :name="tab.name"
          :icon="tab.icon"
          :label="tab.label"
          :to="tab.to"
          exact
          class="modern-btn"
        />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useAuth } from 'src/composables/useAuth';
import { useRollCallStore } from 'src/stores/roll-call-store';
import NavigationItem from 'components/NavigationItem.vue';

// Stores & Composables
const { user, isAuthenticated, isStudent, canManageRollCall, logout: authLogout } = useAuth();
const rollCallStore = useRollCallStore();
const $q = useQuasar();
const router = useRouter();

// State
const leftDrawerOpen = ref(false);
const activeTab = ref('dashboard');
const isOnline = ref(navigator.onLine);
const currentTime = ref('');

// Navigation items
const navigationItems = computed(() => {
  const items = [
    {
      label: 'Главная',
      icon: 'dashboard',
      to: '/',
      roles: ['admin', 'supervisor', 'student'],
    },
    {
      label: 'Перекличка',
      icon: 'how_to_reg',
      to: '/roll-call',
      roles: ['admin', 'supervisor'],
      badge: rollCallStore.currentSession ? `${rollCallStore.completionPercentage}%` : undefined,
    },
    {
      label: 'Студенты',
      icon: 'people',
      to: '/students',
      roles: ['admin', 'supervisor'],
    },
    {
      label: 'Отчеты',
      icon: 'assessment',
      to: '/reports',
      roles: ['admin', 'supervisor'],
    },
    {
      label: 'История',
      icon: 'history',
      to: '/history',
      roles: ['admin', 'supervisor'],
    },
    {
      label: 'Дашборд ДПС',
      icon: 'apartment',
      to: '/supervisor-dashboard',
      roles: ['supervisor'],
    },
    {
      label: 'Студенты ДПС',
      icon: 'people_outline',
      to: '/supervisor-students',
      roles: ['supervisor'],
    },
    {
      label: 'Мой статус',
      icon: 'person',
      to: '/my-status',
      roles: ['student'],
    },
    {
      label: 'Моя комната',
      icon: 'home',
      to: '/my-room',
      roles: ['student'],
    },
  ];

  return items.filter((item) => item.roles.includes(user?.role || 'student'));
});

// Bottom tabs for mobile
const bottomTabs = computed(() => {
  const tabs = [
    {
      name: 'dashboard',
      icon: 'dashboard',
      label: 'Главная',
      to: '/',
    },
    {
      name: 'roll-call',
      icon: 'how_to_reg',
      label: 'Перекличка',
      to: '/roll-call',
    },
    {
      name: 'students',
      icon: 'people',
      label: 'Студенты',
      to: '/students',
    },
    {
      name: 'reports',
      icon: 'assessment',
      label: 'Отчеты',
      to: '/reports',
    },
    {
      name: 'my-status',
      icon: 'person',
      label: 'Статус',
      to: '/my-status',
    },
    {
      name: 'my-room',
      icon: 'home',
      label: 'Комната',
      to: '/my-room',
    },
  ];

  return tabs.filter((tab) => {
    if (isStudent) {
      // Для студентов показываем только главную, статус и комнату
      return ['dashboard', 'my-status', 'my-room'].includes(tab.name);
    } else {
      // Для админов и комендантов скрываем студенческие разделы
      return !['my-status', 'my-room'].includes(tab.name);
    }
  });
});

// Methods
function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

function getRoleLabel(role?: string) {
  switch (role) {
    case 'admin':
      return 'Администратор';
    case 'supervisor':
      return 'Комендант';
    case 'student':
      return 'Студент';
    default:
      return 'Пользователь';
  }
}

function logout() {
  $q.dialog({
    title: 'Выход',
    message: 'Вы уверены, что хотите выйти?',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    void authLogout();
  });
}

function startQuickRollCall() {
  if (user) {
    rollCallStore.startRollCall(
      user.id.toString(),
      user.name || user.username,
      user.dormitory || 'Общежитие №1',
    );
    void router.push('/roll-call');
    leftDrawerOpen.value = false;
  }
}

// Methods
function updateTime() {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Online/Offline detection
function updateOnlineStatus() {
  isOnline.value = navigator.onLine;
}

onMounted(() => {
  // Initialize stores
  rollCallStore.loadFromLocalStorage();

  // Update time every minute
  updateTime();
  const timeInterval = setInterval(updateTime, 60000);

  // Listen for online/offline events
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  // Cleanup
  onUnmounted(() => {
    clearInterval(timeInterval);
    window.removeEventListener('online', updateOnlineStatus);
    window.removeEventListener('offline', updateOnlineStatus);
  });
});
</script>
