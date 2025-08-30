<template>
  <q-card class="student-card q-mb-xs" :class="getCardClass()" bordered flat>
    <q-card-section class="q-pa-sm">
      <div class="row items-center">
        <!-- Student Avatar and Info -->
        <div class="col">
          <div class="row items-center no-wrap">
            <div class="col-auto q-mr-sm">
              <q-avatar :color="getAvatarColor()" text-color="white" size="32px">
                {{ student.name.charAt(0) }}
              </q-avatar>
            </div>

            <div class="col">
              <div class="text-subtitle2 text-weight-medium">{{ student.name }}</div>
              <div class="text-caption text-grey-6">
                <q-icon name="door_front" size="xs" class="q-mr-xs" />
                Комната {{ student.room }}
                <span v-if="student.group" class="q-ml-sm">
                  <q-icon name="group" size="xs" class="q-mr-xs" />
                  {{ student.group }}
                </span>
              </div>
              <div v-if="student.course" class="text-caption text-grey-5">
                {{ student.course }} курс
              </div>
            </div>
          </div>
        </div>

        <!-- Status Indicator -->
        <div class="col-auto q-mr-sm">
          <q-chip
            :color="getStatusColor()"
            text-color="white"
            :icon="getStatusIcon()"
            dense
            size="sm"
          >
            {{ getStatusLabel() }}
          </q-chip>
        </div>

        <!-- Action Buttons -->
        <div v-if="currentSession" class="col-auto">
          <div class="row q-gutter-xs">
            <q-btn
              round
              dense
              size="sm"
              :color="student.status === 'present' ? 'positive' : 'grey-4'"
              :text-color="student.status === 'present' ? 'white' : 'grey-7'"
              icon="check"
              @click="markPresent"
              :loading="isLoading"
            >
              <q-tooltip>Отметить присутствующим</q-tooltip>
            </q-btn>

            <q-btn
              round
              dense
              size="sm"
              :color="student.status === 'absent' ? 'negative' : 'grey-4'"
              :text-color="student.status === 'absent' ? 'white' : 'grey-7'"
              icon="close"
              @click="markAbsent"
              :loading="isLoading"
            >
              <q-tooltip>Отметить отсутствующим</q-tooltip>
            </q-btn>

            <q-btn
              round
              dense
              size="sm"
              color="grey-4"
              text-color="grey-7"
              icon="more_vert"
              @click="showDetails"
            >
              <q-tooltip>Подробнее</q-tooltip>
            </q-btn>
          </div>
        </div>
      </div>

      <!-- Additional Info (when expanded or has notes) -->
      <div v-if="student.notes || student.lastChecked" class="q-mt-sm q-pt-sm border-top">
        <div v-if="student.lastChecked" class="text-caption text-grey-6 q-mb-xs">
          <q-icon name="schedule" size="xs" class="q-mr-xs" />
          Проверено {{ formatTime(student.lastChecked) }}
        </div>
        <div v-if="student.notes" class="text-caption">
          <q-icon name="note" size="xs" class="q-mr-xs" />
          {{ student.notes }}
        </div>
      </div>
    </q-card-section>

    <!-- Student Details Dialog -->
    <q-dialog v-model="showDetailsDialog" persistent>
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ student.name }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-list dense>
            <q-item>
              <q-item-section avatar>
                <q-icon name="door_front" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Комната</q-item-label>
                <q-item-label caption>{{ student.room }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="student.group">
              <q-item-section avatar>
                <q-icon name="group" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Группа</q-item-label>
                <q-item-label caption>{{ student.group }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="student.course">
              <q-item-section avatar>
                <q-icon name="school" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Курс</q-item-label>
                <q-item-label caption>{{ student.course }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="student.phone">
              <q-item-section avatar>
                <q-icon name="phone" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Телефон</q-item-label>
                <q-item-label caption>{{ student.phone }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="info" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Статус</q-item-label>
                <q-item-label caption>{{ getStatusLabel() }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="student.lastChecked">
              <q-item-section avatar>
                <q-icon name="schedule" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Последняя проверка</q-item-label>
                <q-item-label caption>{{ formatDateTime(student.lastChecked) }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>

          <!-- Notes Input -->
          <div v-if="currentSession" class="q-mt-md">
            <q-input
              v-model="notesInput"
              label="Примечания"
              type="textarea"
              outlined
              rows="3"
              placeholder="Добавить примечание..."
            />
          </div>
        </q-card-section>

        <q-card-actions v-if="currentSession" align="around" class="q-pa-md">
          <q-btn
            flat
            label="Присутствует"
            color="positive"
            icon="check"
            @click="markPresentWithNotes"
            :loading="isLoading"
          />
          <q-btn
            flat
            label="Отсутствует"
            color="negative"
            icon="close"
            @click="markAbsentWithNotes"
            :loading="isLoading"
          />
        </q-card-actions>

        <q-card-actions align="right">
          <q-btn flat label="Закрыть" color="primary" @click="closeDetails" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import type { Student } from 'src/stores/roll-call-store';

// Props
interface Props {
  student: Student;
  index: number;
  currentSession: boolean;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  markStudent: [studentId: string, status: 'present' | 'absent', notes?: string];
}>();

// Composables
const $q = useQuasar();

// State
const isLoading = ref(false);
const showDetailsDialog = ref(false);
const notesInput = ref(props.student.notes || '');

// Methods
function getCardClass() {
  switch (props.student.status) {
    case 'present':
      return 'bg-light-green-1 border-positive';
    case 'absent':
      return 'bg-red-1 border-negative';
    case 'unknown':
      return 'bg-amber-1 border-warning';
    default:
      return 'bg-grey-1';
  }
}

function getAvatarColor() {
  switch (props.student.status) {
    case 'present':
      return 'positive';
    case 'absent':
      return 'negative';
    case 'unknown':
      return 'warning';
    default:
      return 'grey';
  }
}

function getStatusColor() {
  switch (props.student.status) {
    case 'present':
      return 'positive';
    case 'absent':
      return 'negative';
    case 'unknown':
      return 'warning';
    default:
      return 'grey';
  }
}

function getStatusIcon() {
  switch (props.student.status) {
    case 'present':
      return 'check_circle';
    case 'absent':
      return 'cancel';
    case 'unknown':
      return 'help';
    default:
      return 'help';
  }
}

function getStatusLabel() {
  switch (props.student.status) {
    case 'present':
      return 'Присутствует';
    case 'absent':
      return 'Отсутствует';
    case 'unknown':
      return 'Не проверен';
    default:
      return 'Неизвестно';
  }
}

function formatTime(date: Date) {
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

function markPresent() {
  isLoading.value = true;
  try {
    emit('markStudent', props.student.id, 'present');

    $q.notify({
      type: 'positive',
      message: `${props.student.name} отмечен присутствующим`,
      position: 'top',
      timeout: 1500,
    });
  } finally {
    isLoading.value = false;
  }
}

function markAbsent() {
  isLoading.value = true;
  try {
    emit('markStudent', props.student.id, 'absent');

    $q.notify({
      type: 'info',
      message: `${props.student.name} отмечен отсутствующим`,
      position: 'top',
      timeout: 1500,
    });
  } finally {
    isLoading.value = false;
  }
}

function showDetails() {
  notesInput.value = props.student.notes || '';
  showDetailsDialog.value = true;
}

function closeDetails() {
  showDetailsDialog.value = false;
  notesInput.value = props.student.notes || '';
}

function markPresentWithNotes() {
  isLoading.value = true;
  try {
    emit('markStudent', props.student.id, 'present', notesInput.value);
    showDetailsDialog.value = false;

    $q.notify({
      type: 'positive',
      message: `${props.student.name} отмечен присутствующим`,
      position: 'top',
      timeout: 1500,
    });
  } finally {
    isLoading.value = false;
  }
}

function markAbsentWithNotes() {
  isLoading.value = true;
  try {
    emit('markStudent', props.student.id, 'absent', notesInput.value);
    showDetailsDialog.value = false;

    $q.notify({
      type: 'info',
      message: `${props.student.name} отмечен отсутствующим`,
      position: 'top',
      timeout: 1500,
    });
  } finally {
    isLoading.value = false;
  }
}
</script>

<style scoped>
.student-card {
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
}

.student-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.border-positive {
  border-left-color: #21ba45;
}

.border-negative {
  border-left-color: #c10015;
}

.border-warning {
  border-left-color: #f2c037;
}

.border-top {
  border-top: 1px solid rgba(0, 0, 0, 0.12);
}

@media (max-width: 600px) {
  .student-card .row {
    flex-direction: column;
    align-items: stretch;
  }

  .student-card .col-auto {
    margin-top: 8px;
    align-self: stretch;
  }

  .student-card .q-gutter-sm {
    justify-content: center;
  }
}
</style>
