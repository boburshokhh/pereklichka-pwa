<template>
  <div class="q-pa-md">
    <div class="row q-col-gutter-md">
      <!-- Welcome Card -->
      <div class="col-12">
        <q-card class="modern-card welcome-card">
          <q-card-section>
            <div class="row items-center">
              <div class="col">
                <h5 class="text-h5 q-ma-none text-white">
                  Добро пожаловать, {{ authStore.user?.name }}!
                </h5>
                <p class="text-subtitle1 text-white-7 q-mt-sm q-mb-none">
                  {{ getRoleDescription() }}
                </p>
              </div>
              <div class="col-auto">
                <q-avatar size="64px" color="white" text-color="primary" class="modern-avatar">
                  {{ authStore.user?.name?.charAt(0) || 'U' }}
                </q-avatar>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Stats Cards (for Admin and Supervisor) -->
      <div v-if="authStore.canManageRollCall" class="col-12">
        <div class="row q-col-gutter-sm">
          <div class="col-6 col-sm-3">
            <q-card class="modern-card">
              <q-card-section class="text-center q-pa-xs">
                <div class="text-h6 text-weight-bold text-primary">
                  {{ rollCallStore.totalStudents }}
                </div>
                <div class="text-caption text-grey-6">Всего</div>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-6 col-sm-3">
            <q-card class="modern-card">
              <q-card-section class="text-center q-pa-xs">
                <div class="text-h6 text-weight-bold text-positive">
                  {{ rollCallStore.presentStudents.length }}
                </div>
                <div class="text-caption text-grey-6">Присутствуют</div>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-6 col-sm-3">
            <q-card class="modern-card">
              <q-card-section class="text-center q-pa-xs">
                <div class="text-h6 text-weight-bold text-negative">
                  {{ rollCallStore.absentStudents.length }}
                </div>
                <div class="text-caption text-grey-6">Отсутствуют</div>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-6 col-sm-3">
            <q-card class="modern-card">
              <q-card-section class="text-center q-pa-xs">
                <div class="text-h6 text-weight-bold text-warning">
                  {{ rollCallStore.unknownStudents.length }}
                </div>
                <div class="text-caption text-grey-6">Не проверены</div>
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

      <!-- Quick Actions -->
      <div class="col-12">
        <q-card class="modern-card">
          <q-card-section>
            <h6 class="text-h6 q-ma-none q-mb-md text-weight-bold">Быстрые действия</h6>
            <div class="row q-col-gutter-sm">
              <div
                v-if="authStore.canManageRollCall && !rollCallStore.currentSession"
                class="col-12 col-sm-6"
              >
                <q-btn
                  color="primary"
                  icon="play_arrow"
                  label="Начать перекличку"
                  class="full-width modern-btn"
                  size="md"
                  @click="startRollCall"
                />
              </div>

              <div v-if="authStore.canManageRollCall" class="col-12 col-sm-6">
                <q-btn
                  color="secondary"
                  icon="people"
                  label="Список студентов"
                  class="full-width modern-btn"
                  size="md"
                  @click="$router.push('/students')"
                />
              </div>

              <div v-if="authStore.isStudent" class="col-12 col-sm-6">
                <q-btn
                  color="primary"
                  icon="person"
                  label="Мой статус"
                  class="full-width modern-btn"
                  size="md"
                  @click="$router.push('/my-status')"
                />
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from 'src/stores/auth-store';
import { useRollCallStore } from 'src/stores/roll-call-store';

// Composables
const router = useRouter();
const authStore = useAuthStore();
const rollCallStore = useRollCallStore();

// Methods
function getRoleDescription() {
  switch (authStore.user?.role) {
    case 'admin':
      return 'У вас есть полный доступ к системе управления перекличкой';
    case 'supervisor':
      return 'Вы можете проводить перекличку и управлять студентами';
    case 'student':
      return 'Вы можете просматривать свой статус в системе';
    default:
      return 'Добро пожаловать в систему';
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

function startRollCall() {
  if (authStore.user) {
    rollCallStore.startRollCall(
      authStore.user.id,
      authStore.user.name,
      authStore.user.dormitory || 'Общежитие №1',
    );
    void router.push('/roll-call');
  }
}

// Lifecycle
onMounted(() => {
  // Initialize auth and load data
  authStore.initializeAuth();
  rollCallStore.loadFromLocalStorage();
});
</script>

<style scoped>
.welcome-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.welcome-card .text-grey-6 {
  color: rgba(255, 255, 255, 0.8) !important;
}
</style>
