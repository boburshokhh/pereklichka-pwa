<template>
  <div class="q-pa-md">
    <!-- Page Header - Compact -->
    <div class="row items-center q-mb-md">
      <div class="col">
        <h5 class="text-h5 q-ma-none">Перекличка</h5>
        <!-- Дата переклички -->
        <div class="text-subtitle1 text-primary q-mt-xs q-mb-xs">
          {{ formatDate(today) }}
        </div>
        <p v-if="rollCallStore.currentSession" class="text-caption text-grey-6 q-mt-xs q-mb-none">
          В процессе
        </p>
      </div>
      <div class="col-auto">
        <q-btn
          v-if="!rollCallStore.currentSession"
          color="primary"
          icon="play_arrow"
          label="Начать"
          size="sm"
          @click="startRollCall"
          :loading="isStarting"
        />
        <q-btn
          v-else
          color="positive"
          icon="check"
          label="Завершить"
          size="sm"
          @click="completeRollCall"
          :loading="isCompleting"
        />
      </div>
    </div>

    <!-- Compact Progress Bar -->
    <div v-if="rollCallStore.currentSession" class="q-mb-sm">
      <div class="row items-center no-wrap q-gutter-xs">
        <div class="col">
          <q-linear-progress
            :value="rollCallStore.completionPercentage / 100"
            color="primary"
            size="4px"
            rounded
          />
        </div>
        <div class="col-auto text-caption text-grey-7">
          {{ rollCallStore.completionPercentage }}%
        </div>
        <div class="col-auto">
          <q-chip dense color="positive" text-color="white" size="sm">
            {{ rollCallStore.presentStudents.length }}
          </q-chip>
          <q-chip dense color="negative" text-color="white" size="sm" class="q-ml-xs">
            {{ rollCallStore.absentStudents.length }}
          </q-chip>
          <q-chip dense color="warning" text-color="white" size="sm" class="q-ml-xs">
            {{ rollCallStore.unknownStudents.length }}
          </q-chip>
        </div>
      </div>
    </div>

    <!-- Compact Search and Filter -->
    <div class="row q-col-gutter-sm q-mb-sm">
      <div class="col-8">
        <q-input v-model="searchQuery" placeholder="Поиск..." outlined dense clearable>
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
      <div class="col-4">
        <q-select
          v-model="filterStatus"
          :options="statusOptions"
          outlined
          dense
          emit-value
          map-options
          clearable
        />
      </div>
    </div>

    <!-- Compact Filter Chips -->
    <div class="q-mb-sm">
      <q-chip
        v-for="chip in filterChips"
        :key="chip.value"
        :color="chip.color"
        text-color="white"
        :outline="filterStatus !== chip.value"
        clickable
        size="sm"
        @click="
          filterStatus =
            filterStatus === chip.value ? 'all' : (chip.value as 'present' | 'absent' | 'unknown')
        "
        class="q-mr-xs"
      >
        {{ chip.label }} ({{ getStatusCount(chip.value) }})
      </q-chip>

      <q-chip
        v-if="hasActiveFilters"
        color="grey"
        text-color="white"
        removable
        size="sm"
        @remove="clearAllFilters"
        class="q-ml-xs"
      >
        Очистить
      </q-chip>
    </div>

    <!-- Mobile-First Student Cards -->
    <div class="students-container">
      <!-- Мобильный вид: карточки студентов -->
      <div class="mobile-cards q-gutter-sm">
        <!-- Заголовок -->
        <div class="mobile-header">
          <div class="text-subtitle1 text-weight-medium text-grey-8">Список студентов</div>
          <q-chip
            v-if="rollCallStore.totalStudents > 0"
            dense
            color="primary"
            text-color="white"
            size="sm"
          >
            {{ rollCallStore.filteredStudents.length }}/{{ rollCallStore.totalStudents }}
          </q-chip>
        </div>

        <!-- Пагинация сверху -->
        <div
          v-if="rollCallStore.pagination.total > rollCallStore.pagination.limit"
          class="mobile-pagination-top"
        >
          <!-- Выбор лимита -->
          <div class="limit-selector q-mb-sm">
            <q-select
              v-model="selectedLimit"
              :options="limitOptions"
              outlined
              dense
              label="Записей на странице"
              style="min-width: 150px"
              @update:model-value="onLimitChange"
            />
          </div>

          <q-pagination
            v-model="rollCallStore.pagination.page"
            :max="rollCallStore.pagination.pages"
            :max-pages="5"
            direction-links
            boundary-links
            color="primary"
            size="sm"
            @update:model-value="onPageChange"
          />
        </div>

        <!-- Список студентов -->
        <div class="student-cards-list">
          <q-card
            v-for="student in paginatedStudents"
            :key="student.record_id"
            class="student-card"
            flat
            bordered
          >
            <q-card-section class="student-card-content">
              <!-- Основная строка -->
              <div class="student-row">
                <!-- Статус-индикатор -->
                <div class="status-indicator" :class="getStatusClass(student.status)"></div>

                <!-- Информация о студенте -->
                <div class="student-main-info">
                  <div class="student-name">{{ student.first_name }} {{ student.last_name }}</div>
                  <div class="student-details">
                    {{ student.student_number }} • {{ student.group_name }}
                  </div>
                </div>

                <!-- Комната и этаж справа -->
                <div class="room-info-compact">
                  <div class="room-number">{{ student.room_number }}</div>
                  <div class="floor-info">{{ student.floor_number }}эт</div>
                </div>
              </div>

              <!-- Действия -->
              <div v-if="rollCallStore.currentSession" class="action-buttons-mobile">
                <q-btn
                  unelevated
                  :color="student.status === 'present' ? 'positive' : 'grey-3'"
                  :text-color="student.status === 'present' ? 'white' : 'grey-7'"
                  label="✓"
                  size="sm"
                  class="action-btn"
                  @click="markStudent(student.record_id, 'present')"
                />

                <q-btn
                  unelevated
                  :color="student.status === 'absent' ? 'negative' : 'grey-3'"
                  :text-color="student.status === 'absent' ? 'white' : 'grey-7'"
                  label="✗"
                  size="sm"
                  class="action-btn"
                  @click="markStudent(student.record_id, 'absent')"
                />

                <q-btn
                  unelevated
                  :color="student.status === 'late' ? 'orange' : 'grey-3'"
                  :text-color="student.status === 'late' ? 'white' : 'grey-7'"
                  label="◐"
                  size="sm"
                  class="action-btn"
                  @click="markStudent(student.record_id, 'late')"
                />

                <q-btn
                  unelevated
                  :color="student.status === 'excused' ? 'blue' : 'grey-3'"
                  :text-color="student.status === 'excused' ? 'white' : 'grey-7'"
                  label="У"
                  size="sm"
                  class="action-btn"
                  @click="markStudent(student.record_id, 'excused')"
                />
              </div>

              <!-- Время отметки (если есть) -->
              <div v-if="student.marked_at" class="marked-time">
                <div class="text-caption text-grey-6">
                  Отмечен: {{ formatDateTime(student.marked_at) }}
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <!-- Пустое состояние -->
        <div v-if="rollCallStore.filteredStudents.length === 0" class="empty-state">
          <div class="empty-icon">📋</div>
          <div class="empty-title">Студенты не найдены</div>
          <div class="empty-subtitle">Попробуйте изменить параметры поиска</div>
          <q-btn
            flat
            color="primary"
            label="Очистить фильтры"
            @click="clearAllFilters"
            class="q-mt-sm"
          />
        </div>

        <!-- Пагинация снизу -->
        <div
          v-if="rollCallStore.pagination.total > rollCallStore.pagination.limit"
          class="mobile-pagination-bottom"
        >
          <!-- Выбор лимита -->
          <div class="limit-selector q-mb-sm">
            <q-select
              v-model="selectedLimit"
              :options="limitOptions"
              outlined
              dense
              label="Записей на странице"
              style="min-width: 150px"
              @update:model-value="onLimitChange"
            />
          </div>

          <q-pagination
            v-model="rollCallStore.pagination.page"
            :max="rollCallStore.pagination.pages"
            :max-pages="5"
            direction-links
            boundary-links
            color="primary"
            size="sm"
            @update:model-value="onPageChange"
          />

          <!-- Информация о количестве -->
          <div class="pagination-info">
            {{ paginationStart }}-{{ paginationEnd }} из {{ rollCallStore.pagination.total }}
          </div>
        </div>
      </div>
    </div>

    <!-- Floating Action Button -->
    <q-page-sticky position="bottom-right" :offset="[18, 18]">
      <q-fab v-if="rollCallStore.currentSession" color="primary" icon="more_vert" direction="up">
        <q-fab-action
          color="positive"
          icon="check_circle"
          label="Завершить"
          @click="completeRollCall"
        />
        <q-fab-action color="warning" icon="refresh" label="Сбросить" @click="resetRollCall" />
        <q-fab-action color="info" icon="file_download" label="Экспорт" @click="exportData" />
      </q-fab>
    </q-page-sticky>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useAuthStore } from 'src/stores/auth-store';
import { useRealRollCallStore } from 'src/stores/real-roll-call-store';

// Composables
const $q = useQuasar();
const authStore = useAuthStore();
const rollCallStore = useRealRollCallStore();

// State
const isStarting = ref(false);
const isCompleting = ref(false);
const searchQuery = ref('');
const filterStatus = ref<'all' | 'present' | 'absent' | 'unknown'>('all');
const filterRoom = ref('');

// Сегодняшняя дата
const today = ref(new Date());

// Выбор лимита пагинации
const selectedLimit = ref(50);
const limitOptions = [
  { label: '20 записей', value: 20 },
  { label: '40 записей', value: 40 },
  { label: '50 записей', value: 50 },
];

// Синхронизируем выбранный лимит с store
watch(selectedLimit, (newLimit) => {
  if (rollCallStore.pagination.limit !== newLimit) {
    rollCallStore.pagination.limit = newLimit;
  }
});

// Computed
const statusOptions = [
  { label: 'Все', value: 'all' },
  { label: 'Присутствуют', value: 'present' },
  { label: 'Отсутствуют', value: 'absent' },
  { label: 'Опоздали', value: 'late' },
  { label: 'Уважительная', value: 'excused' },
  { label: 'Не проверены', value: 'unknown' },
];

const filterChips = [
  { label: 'Присутствуют', value: 'present' as const, color: 'positive', icon: 'check_circle' },
  { label: 'Отсутствуют', value: 'absent' as const, color: 'negative', icon: 'cancel' },
  { label: 'Опоздали', value: 'late' as const, color: 'orange', icon: 'schedule' },
  { label: 'Уважительная', value: 'excused' as const, color: 'blue', icon: 'verified' },
  { label: 'Не проверены', value: 'unknown' as const, color: 'warning', icon: 'help' },
];

const hasActiveFilters = computed(
  () => searchQuery.value || filterStatus.value !== 'all' || filterRoom.value,
);

// Пагинированные студенты для мобильной версии
const paginatedStudents = computed(() => {
  return rollCallStore.filteredStudents;
});

// Информация о пагинации
const paginationStart = computed(() => {
  return (rollCallStore.pagination.page - 1) * rollCallStore.pagination.limit + 1;
});

const paginationEnd = computed(() => {
  const end = rollCallStore.pagination.page * rollCallStore.pagination.limit;
  return Math.min(end, rollCallStore.pagination.total);
});

// Methods

// Методы для статусов (мобильная версия)
function getStatusClass(status: string): string {
  switch (status) {
    case 'present':
      return 'status-present';
    case 'absent':
      return 'status-absent';
    case 'late':
      return 'status-late';
    case 'excused':
      return 'status-excused';
    case 'unknown':
    default:
      return 'status-unknown';
  }
}

// Обработчик изменения страницы
async function onPageChange(newPage: number) {
  if (rollCallStore.currentSession) {
    await rollCallStore.loadStudents(newPage);
  }
}

// Обработчик изменения лимита
async function onLimitChange(newLimit: { label: string; value: number } | number) {
  if (rollCallStore.currentSession) {
    // Извлекаем значение из объекта q-select
    const limitValue = typeof newLimit === 'object' ? newLimit.value : newLimit;

    // Сбрасываем на первую страницу при изменении лимита
    rollCallStore.pagination.page = 1;
    // Обновляем лимит в store
    rollCallStore.pagination.limit = limitValue;
    // Загружаем студентов с новым лимитом
    await rollCallStore.loadStudents(1);
  }
}

function formatDateTime(dateString: string): string {
  if (!dateString) return '';

  const date = new Date(dateString);
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getStatusCount(status: 'present' | 'absent' | 'late' | 'excused' | 'unknown') {
  switch (status) {
    case 'present':
      return rollCallStore.presentStudents.length;
    case 'absent':
      return rollCallStore.absentStudents.length;
    case 'late':
      return rollCallStore.lateStudents.length;
    case 'excused':
      return rollCallStore.excusedStudents.length;
    case 'unknown':
      return rollCallStore.unknownStudents.length;
  }
}

async function startRollCall() {
  isStarting.value = true;
  try {
    await rollCallStore.startRollCall();

    $q.notify({
      type: 'positive',
      message: 'Перекличка начата!',
      position: 'top',
    });
  } catch {
    $q.notify({
      type: 'negative',
      message: 'Ошибка начала переклички',
      position: 'top',
    });
  } finally {
    isStarting.value = false;
  }
}

function completeRollCall() {
  $q.dialog({
    title: 'Завершить перекличку',
    message: 'Вы уверены, что хотите завершить перекличку? Это действие нельзя отменить.',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    isCompleting.value = true;
    rollCallStore
      .completeRollCall()
      .then(() => {
        $q.notify({
          type: 'positive',
          message: 'Перекличка завершена!',
          position: 'top',
        });
      })
      .catch(() => {
        $q.notify({
          type: 'negative',
          message: 'Ошибка завершения переклички',
          position: 'top',
        });
      })
      .finally(() => {
        isCompleting.value = false;
      });
  });
}

function resetRollCall() {
  $q.dialog({
    title: 'Сбросить перекличку',
    message: 'Это действие сбросит все отметки. Вы уверены?',
    cancel: true,
    persistent: true,
  }).onOk(() => {
    // Reset all students to unknown
    rollCallStore.students.forEach((student) => {
      student.status = 'unknown';
      student.notes = '';
    });

    // Обновляем сессию
    void rollCallStore.refreshSession();

    $q.notify({
      type: 'info',
      message: 'Перекличка сброшена',
      position: 'top',
    });
  });
}

function exportData() {
  if (!rollCallStore.currentSession) return;

  const data = {
    session: rollCallStore.currentSession,
    students: rollCallStore.students,
    exportDate: new Date().toISOString(),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `roll-call-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);

  $q.notify({
    type: 'positive',
    message: 'Данные экспортированы',
    position: 'top',
  });
}

async function markStudent(
  recordId: string,
  status: 'present' | 'absent' | 'late' | 'excused',
  notes?: string,
) {
  try {
    await rollCallStore.markStudent(recordId, status, notes);
  } catch {
    $q.notify({
      type: 'negative',
      message: 'Ошибка отметки студента',
      position: 'top',
    });
  }
}

function clearAllFilters() {
  searchQuery.value = '';
  filterStatus.value = 'all';
  filterRoom.value = '';
  rollCallStore.clearFilters();
}

// Форматирование даты
function formatDate(date: Date): string {
  return date.toLocaleDateString('ru-RU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Watchers
watch([searchQuery, filterStatus], () => {
  rollCallStore.setSearchQuery(searchQuery.value);
  rollCallStore.setFilterStatus(filterStatus.value);
});

// Следим за изменениями отфильтрованных студентов и перезагружаем данные
watch(
  [searchQuery, filterStatus],
  async () => {
    if (rollCallStore.currentSession) {
      await rollCallStore.loadStudents(1);
    }
  },
  { deep: true },
);

// Проверяем, не изменился ли день
watch(today, (newDate) => {
  const now = new Date();
  if (
    newDate.getDate() !== now.getDate() ||
    newDate.getMonth() !== now.getMonth() ||
    newDate.getFullYear() !== now.getFullYear()
  ) {
    today.value = now;
  }
});

// Lifecycle
onMounted(async () => {
  // Обновляем дату при загрузке страницы
  today.value = new Date();

  // Check if user has permission
  if (!authStore.isSupervisor) {
    $q.notify({
      type: 'negative',
      message: 'У вас нет прав для проведения переклички',
      position: 'top',
    });
    return;
  }

  // Автоматически загружаем сегодняшнюю сессию
  try {
    await rollCallStore.startRollCall();
  } catch (error) {
    console.error('Ошибка загрузки сессии переклички:', error);
  }
});
</script>

<style scoped>
/* Основные контейнеры */
.students-container {
  min-height: 400px;
  padding-bottom: 80px; /* Отступ для FAB */
}

.mobile-cards {
  max-width: 100%;
}

/* Заголовок мобильной версии */
.mobile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #e0e0e0;
  margin-bottom: 16px;
}

/* Пагинация */
.mobile-pagination-top,
.mobile-pagination-bottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 16px 0;
}

.limit-selector {
  margin-bottom: 12px;
}

.mobile-pagination-bottom {
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.pagination-info {
  font-size: 12px;
  color: #666;
  text-align: center;
}

/* Карточки студентов */
.student-cards-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.student-card {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s ease;
  border: 1px solid #e8e8e8;
}

.student-card:active {
  transform: scale(0.98);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.student-card-content {
  padding: 12px !important;
}

/* Основная строка студента */
.student-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

/* Статус-индикатор */
.status-indicator {
  width: 6px;
  height: 40px;
  border-radius: 3px;
  flex-shrink: 0;
}

.status-present {
  background-color: #4caf50;
}
.status-absent {
  background-color: #f44336;
}
.status-late {
  background-color: #ff9800;
}
.status-excused {
  background-color: #2196f3;
}
.status-unknown {
  background-color: #9e9e9e;
}

/* Информация о студенте */
.student-main-info {
  flex: 1;
  min-width: 0;
}

.student-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.2;
  margin-bottom: 4px;
}

.student-details {
  font-size: 13px;
  color: #666;
  line-height: 1.2;
}

/* Информация о комнате */
.room-info-compact {
  text-align: right;
  flex-shrink: 0;
}

.room-number {
  font-size: 18px;
  font-weight: bold;
  color: #1976d2;
  line-height: 1;
}

.floor-info {
  font-size: 11px;
  color: #666;
  margin-top: 2px;
}

/* Кнопки действий */
.action-buttons-mobile {
  display: flex;
  gap: 8px;
  justify-content: space-between;
  margin-top: 8px;
}

.action-btn {
  flex: 1;
  font-weight: bold;
  font-size: 16px;
  height: 36px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.action-btn:active {
  transform: scale(0.95);
}

/* Время отметки */
.marked-time {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
}

/* Пустое состояние */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-title {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
  color: #333;
}

.empty-subtitle {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

/* Адаптивные стили */
@media (max-width: 480px) {
  .student-card-content {
    padding: 8px !important;
  }

  .student-row {
    gap: 8px;
    margin-bottom: 8px;
  }

  .student-name {
    font-size: 15px;
  }

  .student-details {
    font-size: 12px;
  }

  .room-number {
    font-size: 16px;
  }

  .action-buttons-mobile {
    gap: 6px;
  }

  .action-btn {
    height: 32px;
    font-size: 14px;
  }

  .mobile-header {
    padding: 8px 0;
    margin-bottom: 12px;
  }

  .student-cards-list {
    gap: 6px;
  }
}

/* Компактные стили для очень маленьких экранов */
@media (max-width: 360px) {
  .student-name {
    font-size: 14px;
  }

  .room-number {
    font-size: 15px;
  }

  .action-btn {
    height: 30px;
    font-size: 13px;
  }

  .student-cards-list {
    gap: 4px;
  }
}

/* Глобальные мобильные стили */
@media (max-width: 600px) {
  .q-pa-md {
    padding: 8px;
  }

  .q-mb-md {
    margin-bottom: 8px;
  }

  .q-mb-sm {
    margin-bottom: 6px;
  }
}
</style>
