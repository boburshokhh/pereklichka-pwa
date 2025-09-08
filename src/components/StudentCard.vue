<template>
  <q-card class="student-card q-mb-sm" :class="getCardClass()" bordered flat>
    <q-card-section class="q-pa-sm">
      <div class="row items-center">
        <!-- Student Avatar and Info -->
        <div class="col">
          <div class="row items-center no-wrap">
            <div class="col-auto q-mr-sm">
              <q-avatar :color="getAvatarColor()" text-color="white" size="32px">
                {{ studentName.charAt(0) }}
              </q-avatar>
            </div>

            <div class="col">
              <div class="text-subtitle2 text-weight-bold q-mb-xs">{{ studentName }}</div>
              <div class="text-caption text-grey-7 compact-line">
                <span class="inline-item">
                  <q-icon name="door_front" size="xs" class="q-mr-xs" />
                  {{ roomInfo }}
                </span>
                <span v-if="student.group_name" class="inline-sep">•</span>
                <span v-if="student.group_name" class="inline-item">
                  <q-icon name="group" size="xs" class="q-mr-xs" />
                  {{ student.group_name }}
                </span>
                <span v-if="student.course" class="inline-sep">•</span>
                <span v-if="student.course" class="inline-item">
                  <q-icon name="school" size="xs" class="q-mr-xs" />
                  {{ student.course }} курс
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Status Indicator -->
        <div class="col-auto q-mr-sm">
          <q-chip
            :color="getStatusColor()"
            :class="['status-chip', `status-${student.status}`]"
            size="sm"
            dense
          >
            <span class="status-text">{{ getStatusLabel() }}</span>
          </q-chip>
        </div>

        <!-- Action Buttons -->
        <div v-if="currentSession" class="col-auto">
          <q-btn
            round
            dense
            size="sm"
            color="grey-3"
            text-color="grey-8"
            icon="more_vert"
            @click="openActionSheet"
          />
        </div>
      </div>

      <!-- Additional Info (when expanded or has notes) -->
      <div v-if="student.notes || student.marked_at" class="q-mt-sm q-pt-sm border-top">
        <div v-if="student.marked_at" class="text-caption text-grey-6 q-mb-xs">
          <q-icon name="schedule" size="xs" class="q-mr-xs" />
          {{ formatTime(student.marked_at) }}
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
          <div class="text-h6">{{ studentName }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-list dense>
            <q-item>
              <q-item-section avatar>
                <q-icon name="badge" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Студенческий билет</q-item-label>
                <q-item-label caption>{{ student.student_number }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="door_front" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Комната</q-item-label>
                <q-item-label caption>{{ roomInfo }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="student.group_name">
              <q-item-section avatar>
                <q-icon name="group" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Группа</q-item-label>
                <q-item-label caption>{{ student.group_name }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="student.course">
              <q-item-section avatar>
                <q-icon name="school" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Курс</q-item-label>
                <q-item-label caption>{{ student.course }} курс</q-item-label>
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

            <q-item v-if="student.marked_at">
              <q-item-section avatar>
                <q-icon name="schedule" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Последняя проверка</q-item-label>
                <q-item-label caption>{{ formatDateTime(student.marked_at) }}</q-item-label>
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
            @click="markWithStatus('present')"
            :loading="isLoading"
            size="sm"
          />
          <q-btn
            flat
            label="Опоздал"
            color="orange"
            icon="schedule"
            @click="markWithStatus('late')"
            :loading="isLoading"
            size="sm"
          />
          <q-btn
            flat
            label="Отсутствует"
            color="negative"
            icon="close"
            @click="markWithStatus('absent')"
            :loading="isLoading"
            size="sm"
          />
          <q-btn
            flat
            label="Уважительная"
            color="blue"
            icon="verified"
            @click="markWithStatus('excused')"
            :loading="isLoading"
            size="sm"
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
import { ref, computed } from 'vue';
import { useQuasar } from 'quasar';
import type { RollCallStudent } from 'src/stores/real-roll-call-store';

// Props
interface Props {
  student: RollCallStudent;
  index: number;
  currentSession: boolean;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  markStudent: [
    recordId: string,
    status: 'present' | 'absent' | 'late' | 'excused',
    notes?: string,
  ];
}>();

// Composables
const $q = useQuasar();

// State
const isLoading = ref(false);
const showDetailsDialog = ref(false);
const notesInput = ref(props.student.notes || '');

// Computed property для отображения имени
const studentName = computed(() => {
  return `${props.student.first_name} ${props.student.last_name}`.trim();
});

// Computed property для отображения комнаты
const roomInfo = computed(() => {
  return `${props.student.floor_number}-${props.student.room_number}`;
});

// Methods
function getCardClass() {
  switch (props.student.status) {
    case 'present':
      return 'bg-light-green-1 border-positive';
    case 'absent':
      return 'bg-red-1 border-negative';
    case 'late':
      return 'bg-orange-1 border-orange';
    case 'excused':
      return 'bg-blue-1 border-blue';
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
    case 'late':
      return 'orange';
    case 'excused':
      return 'blue';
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
    case 'late':
      return 'orange';
    case 'excused':
      return 'blue';
    case 'unknown':
      return 'warning';
    default:
      return 'grey';
  }
}

function getStatusLabel() {
  switch (props.student.status) {
    case 'present':
      return 'Присутствует';
    case 'absent':
      return 'Отсутствует';
    case 'late':
      return 'Опоздал';
    case 'excused':
      return 'Уважительная';
    case 'unknown':
      return 'Не проверен';
    default:
      return 'Неизвестно';
  }
}

function formatTime(date: string | Date) {
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

function formatDateTime(date: string | Date) {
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
    emit('markStudent', props.student.record_id, 'present');

    $q.notify({
      type: 'positive',
      message: `${studentName.value} отмечен присутствующим`,
      position: 'top',
      timeout: 1500,
    });
  } finally {
    isLoading.value = false;
  }
}

function showAbsentReasonDialog() {
  const reasonOptions = [
    'Опаздывает',
    'Без уважительной причины',
    'По болезни',
    'По семейным обстоятельствам',
    'Учебная командировка',
    'Другое',
  ];

  $q.dialog({
    title: 'Причина отсутствия',
    message: 'Выберите причину или введите свою',
    options: {
      type: 'radio',
      model: '',
      items: reasonOptions.map((reason) => ({ label: reason, value: reason })),
    },
    cancel: true,
    persistent: false,
  }).onOk((reason) => {
    if (reason === 'Другое') {
      // Показать диалог для ввода произвольной причины
      $q.dialog({
        title: 'Укажите причину',
        message: 'Введите причину отсутствия',
        prompt: {
          model: '',
          type: 'text',
          isValid: (val: string) => val.length > 0,
          label: 'Причина',
        },
        cancel: true,
        persistent: false,
      }).onOk((customReason) => {
        if (customReason) {
          markAbsentWithReason(customReason);
        }
      });
    } else if (reason) {
      markAbsentWithReason(reason);
    }
  });
}

function markAbsentWithReason(reason: string) {
  isLoading.value = true;
  try {
    emit('markStudent', props.student.record_id, 'absent', reason);

    $q.notify({
      type: 'info',
      message: `${studentName.value} отмечен отсутствующим: ${reason}`,
      position: 'top',
      timeout: 2000,
    });
  } finally {
    isLoading.value = false;
  }
}

// Новая функция для отметки с определенным статусом
function markWithStatus(status: 'present' | 'absent' | 'late' | 'excused') {
  isLoading.value = true;
  try {
    emit('markStudent', props.student.record_id, status, notesInput.value);
    showDetailsDialog.value = false;

    const statusLabels = {
      present: 'присутствующим',
      absent: 'отсутствующим',
      late: 'опоздавшим',
      excused: 'по уважительной причине',
    };

    $q.notify({
      type: status === 'present' || status === 'late' ? 'positive' : 'info',
      message: `${studentName.value} отмечен ${statusLabels[status]}`,
      position: 'top',
      timeout: 1500,
    });
  } finally {
    isLoading.value = false;
  }
}

function openActionSheet() {
  $q.dialog({
    title: studentName.value,
    message: 'Выберите действие',
    options: {
      type: 'radio',
      model: '',
      items: [
        { label: 'Присутствует', value: 'present', icon: 'check', color: 'positive' },
        { label: 'Опоздал', value: 'late', icon: 'schedule', color: 'orange' },
        { label: 'Отсутствует', value: 'absent', icon: 'close', color: 'negative' },
        { label: 'Уважительная', value: 'excused', icon: 'verified', color: 'blue' },
        { label: 'Подробнее', value: 'details', icon: 'info', color: 'grey-8' },
      ],
    },
    cancel: true,
    persistent: false,
  }).onOk((action) => {
    if (action === 'present') {
      markPresent();
    } else if (action === 'late') {
      emit('markStudent', props.student.record_id, 'late');
    } else if (action === 'excused') {
      emit('markStudent', props.student.record_id, 'excused');
    } else if (action === 'absent') {
      showAbsentReasonDialog();
    } else if (action === 'details') {
      showDetails();
    }
  });
}

function showDetails() {
  notesInput.value = props.student.notes || '';
  showDetailsDialog.value = true;
}

function closeDetails() {
  showDetailsDialog.value = false;
  notesInput.value = props.student.notes || '';
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function markPresentWithNotes() {
  isLoading.value = true;
  try {
    emit('markStudent', props.student.record_id, 'present', notesInput.value);
    showDetailsDialog.value = false;

    $q.notify({
      type: 'positive',
      message: `${studentName.value} отмечен присутствующим`,
      position: 'top',
      timeout: 1500,
    });
  } finally {
    isLoading.value = false;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function markAbsentWithNotes() {
  isLoading.value = true;
  try {
    emit('markStudent', props.student.record_id, 'absent', notesInput.value);
    showDetailsDialog.value = false;

    $q.notify({
      type: 'info',
      message: `${studentName.value} отмечен отсутствующим`,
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
  border-left: 3px solid transparent;
  background: white;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  border-radius: 8px;
}

.student-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.border-positive {
  border-left-color: #21ba45;
}

.border-negative {
  border-left-color: #c10015;
}

.border-orange {
  border-left-color: #ff9800;
}

.border-blue {
  border-left-color: #2196f3;
}

.border-warning {
  border-left-color: #f2c037;
}

.border-top {
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}

/* Keep actions aligned to the right side on all screens */
.student-card .right-side {
  margin-left: auto;
}

/* Compact secondary info */
.compact-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.inline-item {
  display: inline-flex;
  align-items: center;
}
.inline-sep {
  margin: 0 8px;
  color: #9e9e9e;
}

/* Status chip tuning */
.student-card .status-chip {
  font-weight: 600;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
  min-height: 24px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.student-card .status-chip .status-text {
  font-size: 0.75rem;
  line-height: 1;
  white-space: nowrap;
  margin: 0;
  padding: 0;
}

/* Status chip styles are now handled by Quasar color system for better contrast */

/* Mobile adaptations for status chip */
@media (max-width: 600px) {
  .student-card .status-chip {
    min-height: 28px;
    padding: 10px 18px;
    border-radius: 18px;
  }

  .student-card .status-chip .status-text {
    font-size: 0.8rem;
  }
}

/* Action button improvements */
.student-card .action-btn {
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(2px);
}

.student-card .action-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

/* Subtle micro-interaction for card */
.student-card .compact-line {
  transition: color 0.2s ease;
}

.student-card:hover .compact-line {
  color: rgba(0, 0, 0, 0.8);
}

@media (max-width: 600px) {
  .student-card .row {
    flex-direction: column;
    align-items: stretch;
  }

  .student-card .col-auto {
    margin-top: 12px;
    align-self: stretch;
  }

  .student-card .q-gutter-sm {
    justify-content: center;
  }

  /* Keep compact actions, but make touch area larger */
  .student-card .desktop-actions .q-btn {
    width: 44px;
    height: 44px;
  }
}

/* Default sizes for icon buttons */
.student-card .desktop-actions .q-btn {
  width: 40px;
  height: 40px;
}
</style>
