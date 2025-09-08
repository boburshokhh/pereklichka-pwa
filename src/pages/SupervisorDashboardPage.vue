<template>
  <q-page class="q-pa-md">
    <!-- Заголовок -->
    <div class="text-h5 q-mb-md text-weight-bold text-primary">
      Дашборд коменданта
    </div>

    <!-- Информация о ДПС -->
    <q-card v-if="supervisorStore.dashboard" class="q-mb-md">
      <q-card-section class="bg-primary text-white">
        <div class="text-h6">{{ supervisorStore.dashboard.dormitory.name }}</div>
        <div class="text-subtitle2">{{ supervisorStore.dashboard.dormitory.address }}</div>
        <div class="text-caption q-mt-sm">
          Назначен: {{ formatDate(supervisorStore.dashboard.dormitory.assignedAt) }}
        </div>
      </q-card-section>
    </q-card>

    <!-- Основная статистика -->
    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-6 col-sm-3">
        <q-card class="text-center">
          <q-card-section class="q-pa-sm">
            <div class="text-h6 text-weight-bold text-primary">
              {{ supervisorStore.totalStudents }}
            </div>
            <div class="text-caption text-grey-6">Студентов</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-6 col-sm-3">
        <q-card class="text-center">
          <q-card-section class="q-pa-sm">
            <div class="text-h6 text-weight-bold text-positive">
              {{ supervisorStore.availableBeds }}
            </div>
            <div class="text-caption text-grey-6">Свободных мест</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-6 col-sm-3">
        <q-card class="text-center">
          <q-card-section class="q-pa-sm">
            <div class="text-h6 text-weight-bold text-warning">
              {{ supervisorStore.occupancyRate }}%
            </div>
            <div class="text-caption text-grey-6">Заполненность</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-6 col-sm-3">
        <q-card class="text-center">
          <q-card-section class="q-pa-sm">
            <div class="text-h6 text-weight-bold text-negative">
              {{ supervisorStore.violatorCount }}
            </div>
            <div class="text-caption text-grey-6">Нарушителей</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Детальная статистика -->
    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Статистика по этажам и комнатам</div>
            <div class="row q-col-gutter-sm">
              <div class="col-6">
                <div class="text-subtitle2">Этажи</div>
                <div class="text-h6 text-primary">
                  {{ supervisorStore.dashboard?.statistics.floors.active }} / 
                  {{ supervisorStore.dashboard?.statistics.floors.total }}
                </div>
                <div class="text-caption">активных</div>
              </div>
              <div class="col-6">
                <div class="text-subtitle2">Комнаты</div>
                <div class="text-h6 text-primary">
                  {{ supervisorStore.dashboard?.statistics.rooms.active }} / 
                  {{ supervisorStore.dashboard?.statistics.rooms.total }}
                </div>
                <div class="text-caption">активных</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Статистика по койкам</div>
            <div class="row q-col-gutter-sm">
              <div class="col-6">
                <div class="text-subtitle2">Занято</div>
                <div class="text-h6 text-negative">
                  {{ supervisorStore.dashboard?.statistics.beds.occupied }}
                </div>
              </div>
              <div class="col-6">
                <div class="text-subtitle2">Всего</div>
                <div class="text-h6 text-primary">
                  {{ supervisorStore.dashboard?.statistics.beds.total }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Демографическая информация -->
    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">По полу</div>
            <div v-if="supervisorStore.dashboard?.demographics.gender">
              <div 
                v-for="(count, gender) in supervisorStore.dashboard.demographics.gender" 
                :key="gender"
                class="row items-center q-mb-sm"
              >
                <div class="col">
                  <q-chip 
                    :color="gender === 'male' ? 'blue' : 'pink'" 
                    text-color="white"
                    size="sm"
                  >
                    {{ gender === 'male' ? 'Мужчины' : 'Женщины' }}
                  </q-chip>
                </div>
                <div class="col-auto">
                  <span class="text-h6">{{ count }}</span>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">По курсам</div>
            <div v-if="supervisorStore.dashboard?.demographics.courses">
              <div 
                v-for="(count, courseKey) in supervisorStore.dashboard.demographics.courses" 
                :key="courseKey"
                class="row items-center q-mb-sm"
              >
                <div class="col">
                  <q-chip color="teal" text-color="white" size="sm">
                    {{ courseKey.replace('course_', '') }} курс
                  </q-chip>
                </div>
                <div class="col-auto">
                  <span class="text-h6">{{ count }}</span>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Последние заселения -->
    <q-card v-if="supervisorStore.dashboard?.recentAssignments.length">
      <q-card-section>
        <div class="text-h6 q-mb-md">Последние заселения</div>
        <q-list>
          <q-item 
            v-for="assignment in supervisorStore.dashboard.recentAssignments" 
            :key="`${assignment.studentId}-${assignment.assignedAt}`"
            class="q-pa-none q-mb-sm"
          >
            <q-item-section>
              <q-item-label>
                {{ assignment.lastName }} {{ assignment.firstName }}
              </q-item-label>
              <q-item-label caption>
                {{ assignment.studentId }} • {{ assignment.course }} курс • 
                Комната {{ assignment.roomNumber }}, этаж {{ assignment.floorNumber }}
              </q-item-label>
              <q-item-label caption class="text-grey-6">
                {{ formatDate(assignment.assignedAt) }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>
    </q-card>

    <!-- Индикатор загрузки -->
    <div v-if="supervisorStore.isLoading" class="text-center q-pa-lg">
      <q-spinner size="50px" color="primary" />
      <div class="text-grey-6 q-mt-sm">Загрузка данных...</div>
    </div>

    <!-- Ошибка -->
    <div v-if="supervisorStore.error" class="text-center q-pa-lg">
      <q-icon name="error" size="50px" color="negative" />
      <div class="text-negative q-mt-sm">{{ supervisorStore.error }}</div>
      <q-btn 
        @click="supervisorStore.refreshData" 
        color="primary" 
        class="q-mt-md"
        :loading="supervisorStore.isLoading"
      >
        Попробовать снова
      </q-btn>
    </div>

    <!-- Кнопка обновления -->
    <div class="text-center q-mt-lg">
      <q-btn 
        @click="supervisorStore.refreshData" 
        color="primary" 
        icon="refresh"
        :loading="supervisorStore.isLoading"
      >
        Обновить данные
      </q-btn>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useSupervisorStore } from 'src/stores/supervisor-store';

const supervisorStore = useSupervisorStore();

// Загружаем данные при монтировании компонента
onMounted(() => {
  void supervisorStore.fetchDashboard();
});

// Форматирование даты
const formatDate = (dateString: string): string => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};
</script>

<style scoped>
.q-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.q-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transition: box-shadow 0.3s ease;
}
</style>
