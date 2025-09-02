<template>
  <div class="q-pa-md">
    <!-- Page Header - Compact -->
    <div class="row items-center q-mb-md">
      <div class="col">
        <h5 class="text-h5 q-ma-none">Перекличка</h5>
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

    <!-- Students List -->
    <div class="students-container">
      <q-virtual-scroll
        :items="rollCallStore.filteredStudents"
        separator
        v-slot="{ item: student, index }"
        class="scroll-area"
      >
        <StudentCard
          :key="student.id"
          :student="student"
          :index="index"
          :current-session="!!rollCallStore.currentSession"
          @mark-student="markStudent"
        />
      </q-virtual-scroll>

      <!-- Empty State -->
      <div v-if="rollCallStore.filteredStudents.length === 0" class="text-center q-pa-xl">
        <q-icon name="search_off" size="64px" color="grey-4" class="q-mb-md" />
        <h6 class="text-h6 text-grey-6 q-ma-none">Студенты не найдены</h6>
        <p class="text-body2 text-grey-5 q-mt-sm">
          Попробуйте изменить параметры поиска или очистить фильтры
        </p>
        <q-btn flat color="primary" label="Очистить фильтры" @click="clearAllFilters" />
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
import { useRollCallStore } from 'src/stores/roll-call-store';
import StudentCard from 'components/StudentCard.vue';

// Composables
const $q = useQuasar();
const authStore = useAuthStore();
const rollCallStore = useRollCallStore();

// State
const isStarting = ref(false);
const isCompleting = ref(false);
const searchQuery = ref('');
const filterStatus = ref<'all' | 'present' | 'absent' | 'unknown'>('all');
const filterRoom = ref('');

// Computed
const statusOptions = [
  { label: 'Все', value: 'all' },
  { label: 'Присутствуют', value: 'present' },
  { label: 'Отсутствуют', value: 'absent' },
  { label: 'Не проверены', value: 'unknown' },
];

const filterChips = [
  { label: 'Присутствуют', value: 'present' as const, color: 'positive', icon: 'check_circle' },
  { label: 'Отсутствуют', value: 'absent' as const, color: 'negative', icon: 'cancel' },
  { label: 'Не проверены', value: 'unknown' as const, color: 'warning', icon: 'help' },
];

const hasActiveFilters = computed(
  () => searchQuery.value || filterStatus.value !== 'all' || filterRoom.value,
);

// Methods

function getStatusCount(status: 'present' | 'absent' | 'unknown') {
  switch (status) {
    case 'present':
      return rollCallStore.presentStudents.length;
    case 'absent':
      return rollCallStore.absentStudents.length;
    case 'unknown':
      return rollCallStore.unknownStudents.length;
  }
}

function startRollCall() {
  isStarting.value = true;
  try {
    if (authStore.user) {
      rollCallStore.startRollCall(
        authStore.user.id,
        authStore.user.name,
        authStore.user.dormitory || 'Общежитие №1',
      );

      $q.notify({
        type: 'positive',
        message: 'Перекличка начата!',
        position: 'top',
      });
    }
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
    try {
      rollCallStore.completeRollCall();

      $q.notify({
        type: 'positive',
        message: 'Перекличка завершена!',
        position: 'top',
      });
    } finally {
      isCompleting.value = false;
    }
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
      delete student.lastChecked;
      student.notes = '';
    });

    rollCallStore.updateSessionStats();
    rollCallStore.saveToLocalStorage();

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

function markStudent(studentId: string, status: 'present' | 'absent', notes?: string) {
  rollCallStore.markStudent(studentId, status, notes);
}

function clearAllFilters() {
  searchQuery.value = '';
  filterStatus.value = 'all';
  filterRoom.value = '';
  rollCallStore.clearFilters();
}

// Watchers
watch([searchQuery, filterStatus, filterRoom], () => {
  rollCallStore.setSearchQuery(searchQuery.value);
  rollCallStore.setFilterStatus(filterStatus.value);
  rollCallStore.setFilterRoom(filterRoom.value);
});

// Lifecycle
onMounted(() => {
  rollCallStore.loadFromLocalStorage();

  // Check if user has permission
  if (!authStore.canManageRollCall) {
    $q.notify({
      type: 'negative',
      message: 'У вас нет прав для проведения переклички',
      position: 'top',
    });
  }
});
</script>

<style scoped>
.students-container {
  min-height: 300px;
}

.scroll-area {
  height: 75vh;
}

@media (max-width: 600px) {
  .scroll-area {
    height: 70vh;
  }

  /* Compact mobile styles */
  .q-pa-md {
    padding: 12px;
  }

  .q-mb-md {
    margin-bottom: 12px;
  }

  .q-mb-sm {
    margin-bottom: 8px;
  }
}
</style>
