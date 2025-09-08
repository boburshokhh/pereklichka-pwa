<template>
  <div class="q-pa-md dashboard-container">
    <div class="row q-col-gutter-md">
      <!-- Welcome Card with Time -->
      <div class="col-12">
        <q-card class="modern-card welcome-card">
          <q-card-section>
            <div class="row items-center">
              <div class="col">
                <div class="text-overline text-white q-mb-sm opacity-90">
                  {{ currentDate }}
                </div>
                <h5 class="text-h5 q-ma-none text-white text-weight-bold">
                  Добро пожаловать, {{ authStore.user?.name }}!
                </h5>
                <p class="text-subtitle1 text-white q-mt-sm q-mb-none opacity-85">
                  {{ getRoleDescription() }}
                </p>
                <div class="row items-center q-mt-md">
                  <div class="col-auto">
                    <q-chip
                      :color="isOnline ? 'positive' : 'warning'"
                      text-color="white"
                      size="sm"
                      :icon="isOnline ? 'wifi' : 'wifi_off'"
                    >
                      {{ isOnline ? 'Онлайн' : 'Офлайн' }}
                    </q-chip>
                  </div>
                  <div class="col-auto">
                    <q-chip color="white" text-color="primary" size="sm" icon="schedule">
                      {{ currentTime }}
                    </q-chip>
                  </div>
                </div>
              </div>
              <div class="col-auto text-center">
                <q-avatar
                  size="64px"
                  color="white"
                  text-color="primary"
                  class="modern-avatar q-mb-sm"
                >
                  {{ authStore.user?.name?.charAt(0) || 'U' }}
                </q-avatar>
                <div class="text-caption text-white-7">
                  {{ getRoleLabel(authStore.user?.role) }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Dashboard for Administrators -->
      <template v-if="authStore.user?.role === 'admin'">
        <div class="col-12">
          <h6 class="text-h6 q-ma-none q-mb-md text-primary text-weight-bold">
            <q-icon name="admin_panel_settings" class="q-mr-sm" />
            Администраторская панель
          </h6>
        </div>

        <!-- Admin Statistics -->
        <div class="col-12">
          <div class="row q-col-gutter-sm">
            <div class="col-6 col-sm-3">
              <q-card class="stat-card primary-stat">
                <q-card-section class="text-center">
                  <q-icon name="people" size="32px" color="primary" class="q-mb-sm" />
                  <div class="text-h5 text-weight-bold text-primary">
                    {{ stats.totalStudents || 0 }}
                  </div>
                  <div class="text-caption text-white opacity-90">Всего студентов</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-6 col-sm-3">
              <q-card class="stat-card positive-stat">
                <q-card-section class="text-center">
                  <q-icon name="apartment" size="32px" color="positive" class="q-mb-sm" />
                  <div class="text-h5 text-weight-bold text-positive">
                    {{ stats.totalDormitories || 0 }}
                  </div>
                  <div class="text-caption text-white opacity-90">ДПС</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-6 col-sm-3">
              <q-card class="stat-card info-stat">
                <q-card-section class="text-center">
                  <q-icon name="supervisor_account" size="32px" color="info" class="q-mb-sm" />
                  <div class="text-h5 text-weight-bold text-info">
                    {{ stats.totalSupervisors || 0 }}
                  </div>
                  <div class="text-caption text-white opacity-90">Комендантов</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-6 col-sm-3">
              <q-card class="stat-card warning-stat">
                <q-card-section class="text-center">
                  <q-icon name="how_to_reg" size="32px" color="warning" class="q-mb-sm" />
                  <div class="text-h5 text-weight-bold text-warning">
                    {{ stats.todayRollCalls || 0 }}
                  </div>
                  <div class="text-caption text-white opacity-90">Переклички сегодня</div>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </div>
      </template>

      <!-- Dashboard for Supervisors -->
      <template v-else-if="authStore.user?.role === 'supervisor'">
        <div class="col-12">
          <h6 class="text-h6 q-ma-none q-mb-md text-positive text-weight-bold">
            <q-icon name="apartment" class="q-mr-sm" />
            Панель коменданта
          </h6>
        </div>

        <!-- Supervisor Statistics -->
        <div class="col-12">
          <div class="row q-col-gutter-sm">
            <div class="col-6 col-sm-3">
              <q-card class="stat-card primary-stat">
                <q-card-section class="text-center">
                  <q-icon name="people" size="32px" color="primary" class="q-mb-sm" />
                  <div class="text-h5 text-weight-bold text-primary">
                    {{ supervisorStats.myStudents || 0 }}
                  </div>
                  <div class="text-caption text-white opacity-90">Мои студенты</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-6 col-sm-3">
              <q-card class="stat-card positive-stat">
                <q-card-section class="text-center">
                  <q-icon name="check_circle" size="32px" color="positive" class="q-mb-sm" />
                  <div class="text-h5 text-weight-bold text-positive">
                    {{ supervisorStats.presentToday || 0 }}
                  </div>
                  <div class="text-caption text-white opacity-90">Присутствуют</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-6 col-sm-3">
              <q-card class="stat-card negative-stat">
                <q-card-section class="text-center">
                  <q-icon name="cancel" size="32px" color="negative" class="q-mb-sm" />
                  <div class="text-h5 text-weight-bold text-negative">
                    {{ supervisorStats.absentToday || 0 }}
                  </div>
                  <div class="text-caption text-white opacity-90">Отсутствуют</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-6 col-sm-3">
              <q-card class="stat-card warning-stat">
                <q-card-section class="text-center">
                  <q-icon name="hotel" size="32px" color="warning" class="q-mb-sm" />
                  <div class="text-h5 text-weight-bold text-warning">
                    {{ supervisorStats.occupiedBeds || 0 }}
                  </div>
                  <div class="text-caption text-white opacity-90">Занятые места</div>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </div>
      </template>

      <!-- Dashboard for Students -->
      <template v-else-if="authStore.user?.role === 'student'">
        <div class="col-12">
          <h6 class="text-h6 q-ma-none q-mb-md text-info text-weight-bold">
            <q-icon name="person" class="q-mr-sm" />
            Моя информация
          </h6>
        </div>

        <!-- Student Information -->
        <div class="col-12">
          <div class="row q-col-gutter-sm">
            <div class="col-6 col-sm-6">
              <q-card class="stat-card info-stat">
                <q-card-section class="text-center">
                  <q-icon name="home" size="32px" color="info" class="q-mb-sm" />
                  <div class="text-h6 text-weight-bold text-info">
                    {{ studentInfo.room || 'Не назначена' }}
                  </div>
                  <div class="text-caption text-white opacity-90">Комната</div>
                </q-card-section>
              </q-card>
            </div>

            <div class="col-6 col-sm-6">
              <q-card class="stat-card positive-stat">
                <q-card-section class="text-center">
                  <q-icon name="check_circle" size="32px" color="positive" class="q-mb-sm" />
                  <div class="text-h6 text-weight-bold text-positive">
                    {{ studentInfo.attendanceRate || 0 }}%
                  </div>
                  <div class="text-caption text-white opacity-90">Посещаемость</div>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </div>
      </template>

      <!-- Charts and Visual Data -->
      <div v-if="authStore.canManageRollCall" class="col-12">
        <div class="row q-col-gutter-md">
          <!-- Attendance Chart -->
          <div class="col-12 col-md-6">
            <q-card class="modern-card">
              <q-card-section>
                <h6 class="text-subtitle1 q-ma-none q-mb-md text-weight-bold text-primary">
                  <q-icon name="pie_chart" class="q-mr-sm" />
                  Статистика посещаемости
                </h6>
                <div class="chart-container">
                  <div class="attendance-chart">
                    <div class="chart-center">
                      <div class="text-center">
                        <div class="text-h4 text-weight-bold text-primary">
                          {{ getAttendancePercentage() }}%
                        </div>
                        <div class="text-caption text-primary text-weight-medium">Посещаемость</div>
                      </div>
                    </div>
                    <!-- Простая круговая диаграмма с CSS -->
                    <div class="pie-chart" :style="getPieChartStyle()"></div>
                  </div>

                  <!-- Легенда -->
                  <div class="chart-legend q-mt-md">
                    <div class="row q-col-gutter-sm">
                      <div class="col-6">
                        <div class="legend-item">
                          <div class="legend-color bg-positive"></div>
                          <span class="text-caption text-weight-medium"
                            >Присутствуют ({{ getStat('present') }})</span
                          >
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="legend-item">
                          <div class="legend-color bg-negative"></div>
                          <span class="text-caption text-weight-medium"
                            >Отсутствуют ({{ getStat('absent') }})</span
                          >
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="legend-item">
                          <div class="legend-color bg-warning"></div>
                          <span class="text-caption text-weight-medium"
                            >Опоздали ({{ getStat('late') }})</span
                          >
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="legend-item">
                          <div class="legend-color bg-info"></div>
                          <span class="text-caption text-weight-medium"
                            >Уважительная ({{ getStat('excused') }})</span
                          >
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>

          <!-- Weekly Overview -->
          <div class="col-12 col-md-6">
            <q-card class="modern-card">
              <q-card-section>
                <h6 class="text-subtitle1 q-ma-none q-mb-md text-weight-bold text-positive">
                  <q-icon name="calendar_today" class="q-mr-sm" />
                  Обзор за неделю
                </h6>
                <div class="weekly-chart">
                  <div class="row q-col-gutter-xs">
                    <div v-for="day in weeklyData" :key="day.day" class="col">
                      <div class="day-column text-center">
                        <div class="text-caption text-grey-8 text-weight-medium q-mb-xs">
                          {{ day.day }}
                        </div>
                        <div class="bar-container">
                          <div
                            class="attendance-bar"
                            :style="{ height: getBarHeight(day.percentage) + '%' }"
                            :class="getBarClass(day.percentage)"
                          ></div>
                        </div>
                        <div class="text-caption text-weight-bold text-grey-8 q-mt-xs">
                          {{ day.percentage }}%
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </div>

      <!-- Current Roll Call Status -->
      <div v-if="rollCallStore.currentSession" class="col-12">
        <q-card class="modern-card bg-orange-1">
          <q-card-section class="q-pa-sm">
            <div class="row items-center">
              <div class="col">
                <div class="row items-center q-mb-xs">
                  <div class="col">
                    <h6 class="text-subtitle1 q-ma-none text-weight-bold">Прогресс переклички</h6>
                    <p class="text-caption text-grey-7 q-mt-xs q-mb-none">
                      Начата {{ formatDate(rollCallStore.currentSession?.date) }}
                    </p>
                  </div>
                  <div class="col-auto">
                    <q-circular-progress
                      :value="rollCallStore.completionPercentage"
                      size="32px"
                      :thickness="0.2"
                      color="orange"
                      track-color="grey-3"
                      class="q-mr-sm"
                    >
                      <div class="text-caption text-weight-bold">
                        {{ rollCallStore.completionPercentage }}%
                      </div>
                    </q-circular-progress>
                  </div>
                </div>
                <q-linear-progress
                  :value="rollCallStore.completionPercentage / 100"
                  color="orange"
                  class="modern-progress"
                  size="3px"
                />
              </div>
              <div class="col-auto">
                <q-btn
                  color="orange"
                  icon="play_arrow"
                  label="Продолжить"
                  class="modern-btn"
                  size="sm"
                  dense
                  @click="$router.push('/roll-call')"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Current Roll Call Status -->
      <div v-if="realRollCallStore.currentSession" class="col-12">
        <q-card class="modern-card bg-orange-1">
          <q-card-section>
            <div class="row items-center">
              <div class="col">
                <div class="row items-center q-mb-sm">
                  <div class="col">
                    <h6 class="text-subtitle1 q-ma-none text-weight-bold text-orange-8">
                      <q-icon name="timer" class="q-mr-sm" />
                      Перекличка в процессе
                    </h6>
                    <p class="text-caption text-orange-8 q-mt-xs q-mb-none text-weight-medium">
                      Начата {{ formatTime(realRollCallStore.currentSession?.session_time) }}
                    </p>
                  </div>
                  <div class="col-auto">
                    <q-circular-progress
                      :value="getCompletionPercentage()"
                      size="48px"
                      :thickness="0.15"
                      color="orange-8"
                      track-color="orange-3"
                      class="q-mr-sm"
                    >
                      <div class="text-caption text-weight-bold text-orange-8">
                        {{ getCompletionPercentage() }}%
                      </div>
                    </q-circular-progress>
                  </div>
                </div>
                <div class="row q-col-gutter-sm q-mb-sm">
                  <div class="col-3 text-center">
                    <div class="text-weight-bold text-positive">
                      {{ realRollCallStore.currentSession?.present_count || 0 }}
                    </div>
                    <div class="text-caption text-positive text-weight-medium">Присутствуют</div>
                  </div>
                  <div class="col-3 text-center">
                    <div class="text-weight-bold text-negative">
                      {{ realRollCallStore.currentSession?.absent_count || 0 }}
                    </div>
                    <div class="text-caption text-negative text-weight-medium">Отсутствуют</div>
                  </div>
                  <div class="col-3 text-center">
                    <div class="text-weight-bold text-warning">
                      {{ realRollCallStore.currentSession?.late_count || 0 }}
                    </div>
                    <div class="text-caption text-warning text-weight-medium">Опоздали</div>
                  </div>
                  <div class="col-3 text-center">
                    <div class="text-weight-bold text-info">
                      {{ realRollCallStore.currentSession?.excused_count || 0 }}
                    </div>
                    <div class="text-caption text-info text-weight-medium">Уважительная</div>
                  </div>
                </div>
                <q-linear-progress
                  :value="getCompletionPercentage() / 100"
                  color="orange-8"
                  class="modern-progress"
                  size="4px"
                />
              </div>
              <div class="col-auto">
                <q-btn
                  color="orange-8"
                  icon="play_arrow"
                  label="Продолжить"
                  class="modern-btn"
                  size="md"
                  @click="$router.push('/roll-call')"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Quick Actions -->
      <div class="col-12">
        <q-card class="modern-card">
          <q-card-section>
            <h6 class="text-subtitle1 q-ma-none q-mb-md text-weight-bold text-warning">
              <q-icon name="bolt" class="q-mr-sm" />
              Быстрые действия
            </h6>

            <!-- Admin Actions -->
            <div v-if="authStore.user?.role === 'admin'" class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6 col-md-4">
                <q-btn
                  color="primary"
                  icon="people"
                  label="Управление пользователями"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="$router.push('/users')"
                />
              </div>
              <div class="col-12 col-sm-6 col-md-4">
                <q-btn
                  color="positive"
                  icon="apartment"
                  label="Управление ДПС"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="$router.push('/dormitories')"
                />
              </div>
              <div class="col-12 col-sm-6 col-md-4">
                <q-btn
                  color="info"
                  icon="assessment"
                  label="Отчеты"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="$router.push('/reports')"
                />
              </div>
            </div>

            <!-- Supervisor Actions -->
            <div v-else-if="authStore.user?.role === 'supervisor'" class="row q-col-gutter-sm">
              <div v-if="!realRollCallStore.currentSession" class="col-12 col-sm-6">
                <q-btn
                  color="primary"
                  icon="play_arrow"
                  label="Начать перекличку"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="startRollCall"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-btn
                  color="positive"
                  icon="people"
                  label="Мои студенты"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="$router.push('/supervisor-students')"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-btn
                  color="info"
                  icon="dashboard"
                  label="Дашборд ДПС"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="$router.push('/supervisor-dashboard')"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-btn
                  color="warning"
                  icon="history"
                  label="История"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="$router.push('/history')"
                />
              </div>
            </div>

            <!-- Student Actions -->
            <div v-else-if="authStore.user?.role === 'student'" class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-btn
                  color="primary"
                  icon="person"
                  label="Мой статус"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="$router.push('/my-status')"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-btn
                  color="positive"
                  icon="home"
                  label="Моя комната"
                  class="full-width modern-btn action-btn"
                  size="md"
                  @click="$router.push('/my-room')"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Recent Activity -->
      <div class="col-12">
        <q-card class="modern-card">
          <q-card-section>
            <h6 class="text-subtitle1 q-ma-none q-mb-md text-weight-bold text-info">
              <q-icon name="history" class="q-mr-sm" />
              Последняя активность
            </h6>

            <div v-if="recentActivity.length === 0" class="text-center q-pa-md">
              <q-icon name="inbox" size="48px" color="grey-4" />
              <div class="text-grey-7 q-mt-sm text-weight-medium">Нет активности</div>
            </div>

            <q-list v-else separator class="recent-activity-list">
              <q-item v-for="activity in recentActivity" :key="activity.id" class="q-pa-sm">
                <q-item-section avatar>
                  <q-avatar :color="getActivityColor(activity.type)" text-color="white" size="32px">
                    <q-icon :name="getActivityIcon(activity.type)" />
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-medium text-grey-9">{{
                    activity.title
                  }}</q-item-label>
                  <q-item-label caption class="text-grey-7">{{
                    activity.description
                  }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label caption class="text-grey-6">{{
                    formatTime(activity.timestamp)
                  }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from 'src/stores/auth-store';
import { useRollCallStore } from 'src/stores/roll-call-store';
import { useRealRollCallStore } from 'src/stores/real-roll-call-store';
import { useRoomStore } from 'src/stores/room-store';
import { useSupervisorStore } from 'src/stores/supervisor-store';

// Composables
const router = useRouter();
const authStore = useAuthStore();
const rollCallStore = useRollCallStore();
const realRollCallStore = useRealRollCallStore();
const roomStore = useRoomStore();
const supervisorStore = useSupervisorStore();

// State
const currentTime = ref('');
const currentDate = ref('');
const isOnline = ref(navigator.onLine);
const stats = ref({
  totalStudents: 0,
  totalDormitories: 0,
  totalSupervisors: 0,
  todayRollCalls: 0,
});

const supervisorStats = ref({
  myStudents: 0,
  presentToday: 0,
  absentToday: 0,
  occupiedBeds: 0,
});

const studentInfo = ref({
  room: '',
  attendanceRate: 0,
});

const recentActivity = ref([
  {
    id: 1,
    type: 'roll-call',
    title: 'Перекличка завершена',
    description: 'Проверено 45 из 50 студентов',
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 минут назад
  },
  {
    id: 2,
    type: 'student',
    title: 'Новый студент',
    description: 'Иван Петров добавлен в систему',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 часа назад
  },
  {
    id: 3,
    type: 'system',
    title: 'Обновление системы',
    description: 'Система обновлена до версии 2.1.0',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 день назад
  },
]);

const weeklyData = ref([
  { day: 'Пн', percentage: 85 },
  { day: 'Вт', percentage: 92 },
  { day: 'Ср', percentage: 78 },
  { day: 'Чт', percentage: 90 },
  { day: 'Пт', percentage: 88 },
  { day: 'Сб', percentage: 75 },
  { day: 'Вс', percentage: 82 },
]);

// Methods
function getRoleDescription() {
  switch (authStore.user?.role) {
    case 'admin':
      return 'У вас есть полный доступ к системе управления общежитиями';
    case 'supervisor':
      return `Комендант ${authStore.user?.dormitory || 'ДПС'} - управление перекличкой и студентами`;
    case 'student':
      return 'Вы можете просматривать информацию о своей комнате и посещаемости';
    default:
      return 'Добро пожаловать в систему управления общежитиями';
  }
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

function formatTime(time: string | Date | null | undefined) {
  if (!time) return 'Не указано';

  try {
    const timeObj = new Date(time);
    if (isNaN(timeObj.getTime())) return 'Неверное время';

    return new Intl.DateTimeFormat('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(timeObj);
  } catch {
    return 'Ошибка времени';
  }
}

function formatDate(date: Date | string | null | undefined) {
  if (!date) return 'Не указано';

  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return 'Неверная дата';

    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(dateObj);
  } catch {
    return 'Ошибка даты';
  }
}

function updateTime() {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
  currentDate.value = now.toLocaleDateString('ru-RU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function updateOnlineStatus() {
  isOnline.value = navigator.onLine;
}

function getCompletionPercentage() {
  if (!realRollCallStore.currentSession || !realRollCallStore.currentSession.total_students) {
    return 0;
  }

  const checked =
    (realRollCallStore.currentSession.present_count || 0) +
    (realRollCallStore.currentSession.absent_count || 0) +
    (realRollCallStore.currentSession.late_count || 0) +
    (realRollCallStore.currentSession.excused_count || 0);

  return Math.round((checked / realRollCallStore.currentSession.total_students) * 100);
}

function getAttendancePercentage() {
  const total = getStat('present') + getStat('absent') + getStat('late') + getStat('excused');
  if (total === 0) return 0;
  return Math.round((getStat('present') / total) * 100);
}

function getStat(type: string) {
  if (!realRollCallStore.currentSession) return 0;

  switch (type) {
    case 'present':
      return realRollCallStore.currentSession.present_count || 0;
    case 'absent':
      return realRollCallStore.currentSession.absent_count || 0;
    case 'late':
      return realRollCallStore.currentSession.late_count || 0;
    case 'excused':
      return realRollCallStore.currentSession.excused_count || 0;
    default:
      return 0;
  }
}

function getPieChartStyle() {
  const present = getStat('present');
  const absent = getStat('absent');
  const late = getStat('late');
  const excused = getStat('excused');
  const total = present + absent + late + excused;

  if (total === 0) {
    return {
      background: 'conic-gradient(#e0e0e0 0deg 360deg)',
    };
  }

  const presentAngle = (present / total) * 360;
  const absentAngle = (absent / total) * 360;
  const lateAngle = (late / total) * 360;
  const excusedAngle = (excused / total) * 360;

  let angle = 0;
  const gradients = [];

  if (present > 0) {
    gradients.push(`#21ba45 ${angle}deg ${angle + presentAngle}deg`);
    angle += presentAngle;
  }

  if (absent > 0) {
    gradients.push(`#c10015 ${angle}deg ${angle + absentAngle}deg`);
    angle += absentAngle;
  }

  if (late > 0) {
    gradients.push(`#f2c037 ${angle}deg ${angle + lateAngle}deg`);
    angle += lateAngle;
  }

  if (excused > 0) {
    gradients.push(`#31ccec ${angle}deg ${angle + excusedAngle}deg`);
    angle += excusedAngle;
  }

  return {
    background: `conic-gradient(${gradients.join(', ')})`,
  };
}

function getBarHeight(percentage: number) {
  return Math.max(10, percentage); // Минимальная высота 10%
}

function getBarClass(percentage: number) {
  if (percentage >= 90) return 'bar-excellent';
  if (percentage >= 80) return 'bar-good';
  if (percentage >= 70) return 'bar-average';
  return 'bar-poor';
}

function getActivityColor(type: string) {
  switch (type) {
    case 'roll-call':
      return 'primary';
    case 'student':
      return 'positive';
    case 'system':
      return 'info';
    default:
      return 'grey';
  }
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'roll-call':
      return 'how_to_reg';
    case 'student':
      return 'person_add';
    case 'system':
      return 'system_update';
    default:
      return 'info';
  }
}

async function startRollCall() {
  try {
    if (authStore.user?.role === 'supervisor') {
      await realRollCallStore.startRollCall();
      await router.push('/roll-call');
    }
  } catch (error) {
    console.error('Ошибка запуска переклички:', error);
  }
}

async function loadData() {
  try {
    // Загрузка данных в зависимости от роли
    if (authStore.user?.role === 'admin') {
      // Загрузка административной статистики
      stats.value = {
        totalStudents: 150,
        totalDormitories: 5,
        totalSupervisors: 8,
        todayRollCalls: 3,
      };
    } else if (authStore.user?.role === 'supervisor') {
      // Загрузка статистики коменданта
      try {
        await supervisorStore.fetchDashboard();
        await supervisorStore.fetchStudents();

        supervisorStats.value = {
          myStudents: supervisorStore.students.length,
          presentToday: supervisorStore.students.filter((s) => s.isActive).length,
          absentToday: supervisorStore.students.filter((s) => !s.isActive).length,
          occupiedBeds: supervisorStore.dashboard?.statistics?.beds?.occupied || 0,
        };
      } catch (error) {
        console.error('Ошибка загрузки данных коменданта:', error);
        // Устанавливаем значения по умолчанию
        supervisorStats.value = {
          myStudents: 0,
          presentToday: 0,
          absentToday: 0,
          occupiedBeds: 0,
        };
      }

      // Попытка получить текущую сессию
      try {
        await realRollCallStore.refreshSession();
      } catch (error) {
        console.error('Ошибка получения сессии:', error);
      }
    } else if (authStore.user?.role === 'student') {
      // Загрузка информации о студенте
      try {
        await roomStore.fetchMyRoom();

        if (roomStore.roomInfo) {
          studentInfo.value = {
            room: roomStore.roomInfo.room?.number || 'Не назначена',
            attendanceRate: 85, // TODO: получать реальные данные
          };
        }
      } catch (error) {
        console.error('Ошибка загрузки информации о комнате:', error);
        studentInfo.value = {
          room: 'Не назначена',
          attendanceRate: 0,
        };
      }
    }
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
  }
}

// Lifecycle
let timeInterval: NodeJS.Timeout;

onMounted(() => {
  // Initialize auth and load data
  void authStore.initializeAuth();
  rollCallStore.loadFromLocalStorage();

  // Update time immediately and every minute
  updateTime();
  timeInterval = setInterval(updateTime, 60000);

  // Listen for online/offline events
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  // Load dashboard data
  void loadData();
});

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
  window.removeEventListener('online', updateOnlineStatus);
  window.removeEventListener('offline', updateOnlineStatus);
});
</script>

<style scoped>
.dashboard-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.welcome-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 8px 32px rgba(102, 126, 234, 0.2);
  border-radius: 16px;
}

.welcome-card .text-grey-6 {
  color: rgba(255, 255, 255, 0.8) !important;
}

.welcome-card .text-white-7 {
  color: rgba(255, 255, 255, 0.9) !important;
}

.modern-card {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.modern-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

.stat-card {
  border-radius: 12px;
  transition: all 0.3s ease;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.primary-stat {
  background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);
  color: white;
}

.positive-stat {
  background: linear-gradient(135deg, #388e3c 0%, #66bb6a 100%);
  color: white;
}

.negative-stat {
  background: linear-gradient(135deg, #d32f2f 0%, #ef5350 100%);
  color: white;
}

.warning-stat {
  background: linear-gradient(135deg, #f57c00 0%, #ffb74d 100%);
  color: white;
}

.info-stat {
  background: linear-gradient(135deg, #0288d1 0%, #4fc3f7 100%);
  color: white;
}

/* Chart Styles */
.chart-container {
  padding: 16px;
}

.attendance-chart {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 20px;
}

.pie-chart {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  position: relative;
}

.chart-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}

.chart-legend {
  display: grid;
  gap: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 2px;
  flex-shrink: 0;
}

/* Weekly Chart */
.weekly-chart {
  padding: 16px 8px;
}

.day-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.bar-container {
  height: 80px;
  width: 20px;
  background: #f5f5f5;
  border-radius: 10px;
  display: flex;
  align-items: flex-end;
  position: relative;
  overflow: hidden;
}

.attendance-bar {
  width: 100%;
  border-radius: 10px;
  transition: all 0.3s ease;
  min-height: 8px;
}

.bar-excellent {
  background: linear-gradient(to top, #4caf50, #8bc34a);
}

.bar-good {
  background: linear-gradient(to top, #2196f3, #03a9f4);
}

.bar-average {
  background: linear-gradient(to top, #ff9800, #ffc107);
}

.bar-poor {
  background: linear-gradient(to top, #f44336, #e91e63);
}

/* Action Buttons */
.action-btn {
  border-radius: 12px;
  text-transform: none;
  font-weight: 600;
  padding: 12px 24px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

/* Recent Activity */
.recent-activity-list {
  border-radius: 12px;
}

.recent-activity-list .q-item {
  border-radius: 8px;
  margin-bottom: 4px;
  transition: all 0.3s ease;
}

.recent-activity-list .q-item:hover {
  background: rgba(25, 118, 210, 0.04);
  transform: translateX(4px);
}

/* Modern Progress */
.modern-progress {
  border-radius: 2px;
  overflow: hidden;
}

/* Responsive Design */
@media (max-width: 768px) {
  .dashboard-container {
    padding: 8px;
  }

  .pie-chart {
    width: 100px;
    height: 100px;
  }

  .bar-container {
    height: 60px;
    width: 16px;
  }

  .stat-card .q-card-section {
    padding: 12px;
  }

  .action-btn {
    padding: 8px 16px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .welcome-card .text-h5 {
    font-size: 1.2rem;
  }

  .stat-card .text-h5 {
    font-size: 1.1rem;
  }
}
</style>
