<template>
  <q-page class="q-pa-md">
    <!-- Заголовок -->
    <div class="text-h5 q-mb-md text-weight-bold text-primary">
      Студенты ДПС
    </div>

    <!-- Фильтры -->
    <q-card class="q-mb-md">
      <q-card-section>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <q-input
              v-model="searchQuery"
              label="Поиск по имени или ID"
              outlined
              dense
              clearable
              @update:model-value="onSearch"
            >
              <template v-slot:prepend>
                <q-icon name="search" />
              </template>
            </q-input>
          </div>
          <div class="col-6 col-sm-3">
            <q-select
              v-model="selectedCourse"
              :options="courseOptions"
              label="Курс"
              outlined
              dense
              clearable
              @update:model-value="onFilterChange"
            />
          </div>
          <div class="col-6 col-sm-3">
            <q-select
              v-model="selectedGender"
              :options="genderOptions"
              label="Пол"
              outlined
              dense
              clearable
              @update:model-value="onFilterChange"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Список студентов -->
    <div v-if="supervisorStore.students.length > 0">
      <q-card v-for="student in supervisorStore.students" :key="student.id" class="q-mb-sm">
        <q-card-section>
          <div class="row items-center">
            <div class="col">
              <div class="text-h6">
                {{ student.lastName }} {{ student.firstName }}
                <span v-if="student.middleName">{{ student.middleName }}</span>
              </div>
              <div class="text-subtitle2 q-mt-xs">
                {{ student.studentId }} • {{ student.course }} курс
              </div>
              <div class="text-caption q-mt-xs">
                Комната {{ student.accommodation.roomNumber }}, 
                этаж {{ student.accommodation.floorNumber }}, 
                койка {{ student.accommodation.bedNumber }}
              </div>
              <div class="text-caption text-grey-6 q-mt-xs">
                Заселен: {{ formatDate(student.accommodation.assignedAt) }}
              </div>
            </div>
            <div class="col-auto">
              <div class="text-right">
                <q-chip 
                  :color="student.gender === 'male' ? 'blue' : 'pink'" 
                  text-color="white"
                  size="sm"
                >
                  {{ student.gender === 'male' ? 'М' : 'Ж' }}
                </q-chip>
                <q-chip 
                  v-if="student.isViolator" 
                  color="negative" 
                  text-color="white"
                  size="sm"
                  class="q-mt-xs"
                >
                  Нарушитель
                </q-chip>
                <q-chip 
                  v-if="!student.isActive" 
                  color="grey" 
                  text-color="white"
                  size="sm"
                  class="q-mt-xs"
                >
                  Неактивен
                </q-chip>
              </div>
            </div>
          </div>
          
          <!-- Контактная информация -->
          <div v-if="student.phone || student.email" class="q-mt-md">
            <div class="text-caption text-grey-6">Контакты:</div>
            <div class="row q-col-gutter-sm">
              <div v-if="student.phone" class="col-auto">
                <q-chip size="sm" color="green" text-color="white">
                  <q-icon name="phone" size="xs" />
                  {{ student.phone }}
                </q-chip>
              </div>
              <div v-if="student.email" class="col-auto">
                <q-chip size="sm" color="blue" text-color="white">
                  <q-icon name="email" size="xs" />
                  {{ student.email }}
                </q-chip>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Пустое состояние -->
    <div v-else-if="!supervisorStore.isLoading && !supervisorStore.error" class="text-center q-pa-lg">
      <q-icon name="people" size="50px" color="grey-4" />
      <div class="text-grey-6 q-mt-sm">Студенты не найдены</div>
    </div>

    <!-- Пагинация -->
    <div v-if="supervisorStore.pagination.pages > 1" class="text-center q-mt-lg">
      <q-pagination
        v-model="currentPage"
        :max="supervisorStore.pagination.pages"
        :max-pages="5"
        boundary-numbers
        @update:model-value="onPageChange"
      />
      <div class="text-caption text-grey-6 q-mt-sm">
        Страница {{ supervisorStore.pagination.page }} из {{ supervisorStore.pagination.pages }}
        (всего {{ supervisorStore.pagination.total }} студентов)
      </div>
    </div>

    <!-- Индикатор загрузки -->
    <div v-if="supervisorStore.isLoading" class="text-center q-pa-lg">
      <q-spinner size="50px" color="primary" />
      <div class="text-grey-6 q-mt-sm">Загрузка студентов...</div>
    </div>

    <!-- Ошибка -->
    <div v-if="supervisorStore.error" class="text-center q-pa-lg">
      <q-icon name="error" size="50px" color="negative" />
      <div class="text-negative q-mt-sm">{{ supervisorStore.error }}</div>
      <q-btn 
        @click="loadStudents" 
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
        @click="loadStudents" 
        color="primary" 
        icon="refresh"
        :loading="supervisorStore.isLoading"
      >
        Обновить список
      </q-btn>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useSupervisorStore } from 'src/stores/supervisor-store';

const supervisorStore = useSupervisorStore();

// Фильтры
const searchQuery = ref('');
const selectedCourse = ref<number | null>(null);
const selectedGender = ref<string | null>(null);
const currentPage = ref(1);

// Опции для фильтров
const courseOptions = [
  { label: '1 курс', value: 1 },
  { label: '2 курс', value: 2 },
  { label: '3 курс', value: 3 },
  { label: '4 курс', value: 4 },
  { label: '5 курс', value: 5 },
];

const genderOptions = [
  { label: 'Мужчины', value: 'male' },
  { label: 'Женщины', value: 'female' },
];

// Загрузка студентов
const loadStudents = () => {
  const params: {
    page?: number;
    limit?: number;
    search?: string;
    course?: number;
    gender?: string;
  } = {
    page: currentPage.value,
    limit: 20,
  };
  
  if (searchQuery.value) params.search = searchQuery.value;
  if (selectedCourse.value) params.course = selectedCourse.value;
  if (selectedGender.value) params.gender = selectedGender.value;
  
  void supervisorStore.fetchStudents(params);
};

// Обработчики изменений
const onSearch = () => {
  currentPage.value = 1;
  void loadStudents();
};

const onFilterChange = () => {
  currentPage.value = 1;
  void loadStudents();
};

const onPageChange = (page: number) => {
  currentPage.value = page;
  void loadStudents();
};

// Следим за изменениями пагинации из store
watch(() => supervisorStore.pagination.page, (newPage) => {
  currentPage.value = newPage;
});

// Загружаем данные при монтировании
onMounted(() => {
  void loadStudents();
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
