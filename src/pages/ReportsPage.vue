<template>
  <div class="q-pa-md">
    <!-- Page Header -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <h4 class="text-h4 q-ma-none">Отчеты и статистика</h4>
        <p class="text-subtitle1 text-grey-6 q-mt-sm q-mb-none">
          Аналитика по перекличкам и студентам
        </p>
      </div>
      <div class="col-auto">
        <q-btn color="primary" icon="file_download" label="Экспорт" @click="exportReport" />
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6">{{ rollCallStore.totalStudents }}</div>
            <div class="text-caption text-grey-6">Всего студентов</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6 text-positive">{{ rollCallStore.presentStudents.length }}</div>
            <div class="text-caption text-grey-6">Присутствуют сегодня</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6 text-negative">{{ rollCallStore.absentStudents.length }}</div>
            <div class="text-caption text-grey-6">Отсутствуют сегодня</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-h6 text-warning">{{ rollCallStore.unknownStudents.length }}</div>
            <div class="text-caption text-grey-6">Не проверены</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Roll Call History -->
    <q-card class="q-mb-lg">
      <q-card-section>
        <h6 class="text-h6 q-ma-none q-mb-md">История перекличек</h6>

        <div v-if="rollCallStore.rollCallHistory.length === 0" class="text-center q-pa-xl">
          <q-icon name="history" size="64px" color="grey-4" class="q-mb-md" />
          <h6 class="text-h6 text-grey-6 q-ma-none">История пуста</h6>
          <p class="text-body2 text-grey-5 q-mt-sm">
            Проведите первую перекличку, чтобы увидеть статистику
          </p>
        </div>

        <div v-else>
          <q-list separator>
            <q-item v-for="session in rollCallStore.rollCallHistory" :key="session.id">
              <q-item-section>
                <q-item-label class="text-weight-medium">
                  Перекличка от {{ formatDate(session.date) }}
                </q-item-label>
                <q-item-label caption>
                  {{ session.supervisorName }} • {{ session.dormitory }}
                </q-item-label>
              </q-item-section>

              <q-item-section side>
                <div class="text-right">
                  <div class="text-caption text-grey-6">Присутствуют</div>
                  <div class="text-h6 text-positive">{{ session.presentCount }}</div>
                </div>
              </q-item-section>

              <q-item-section side>
                <div class="text-right">
                  <div class="text-caption text-grey-6">Отсутствуют</div>
                  <div class="text-h6 text-negative">{{ session.absentCount }}</div>
                </div>
              </q-item-section>

              <q-item-section side>
                <q-btn
                  flat
                  round
                  dense
                  icon="visibility"
                  color="primary"
                  @click="viewSessionDetails(session)"
                >
                  <q-tooltip>Просмотреть детали</q-tooltip>
                </q-btn>
              </q-item-section>
            </q-item>
          </q-list>
        </div>
      </q-card-section>
    </q-card>

    <!-- Current Session Status -->
    <q-card v-if="rollCallStore.currentSession" class="bg-orange-1">
      <q-card-section>
        <div class="row items-center">
          <div class="col">
            <h6 class="text-h6 q-ma-none">Текущая перекличка</h6>
            <p class="text-body2 text-grey-7 q-mt-sm q-mb-none">
              Начата {{ formatDate(rollCallStore.currentSession.date) }}
            </p>
            <q-linear-progress
              :value="rollCallStore.completionPercentage / 100"
              color="orange"
              class="q-mt-md"
            />
            <div class="text-caption text-grey-6 q-mt-xs">
              {{ rollCallStore.completionPercentage }}% завершено
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              color="orange"
              icon="play_arrow"
              label="Продолжить"
              @click="$router.push('/roll-call')"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useRollCallStore } from 'src/stores/roll-call-store';
import type { RollCallSession } from 'src/stores/roll-call-store';

// Composables
const $q = useQuasar();
const rollCallStore = useRollCallStore();

// Methods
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

function viewSessionDetails(session: RollCallSession) {
  $q.dialog({
    title: `Перекличка от ${formatDate(session.date)}`,
    message: `
      <div class="q-gutter-y-md">
        <div><strong>Комендант:</strong> ${session.supervisorName}</div>
        <div><strong>Общежитие:</strong> ${session.dormitory}</div>
        <div><strong>Всего студентов:</strong> ${session.totalStudents}</div>
        <div><strong>Присутствуют:</strong> ${session.presentCount}</div>
        <div><strong>Отсутствуют:</strong> ${session.absentCount}</div>
        <div><strong>Не проверены:</strong> ${session.unknownCount}</div>
      </div>
    `,
    html: true,
    ok: 'Закрыть',
  });
}

function exportReport() {
  const data = {
    currentDate: new Date().toISOString(),
    totalStudents: rollCallStore.totalStudents,
    presentStudents: rollCallStore.presentStudents.length,
    absentStudents: rollCallStore.absentStudents.length,
    unknownStudents: rollCallStore.unknownStudents.length,
    history: rollCallStore.rollCallHistory,
    currentSession: rollCallStore.currentSession,
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `roll-call-report-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);

  $q.notify({
    type: 'positive',
    message: 'Отчет экспортирован',
    position: 'top',
  });
}

// Lifecycle
onMounted(() => {
  rollCallStore.loadFromLocalStorage();
});
</script>
