<template>
  <q-card class="room-info-card">
    <q-card-section>
      <div class="text-h6 text-primary q-mb-sm flex items-center">
        <q-icon name="home" class="q-mr-sm" />
        Информация о комнате
      </div>

      <!-- Загрузка -->
      <div v-if="roomStore.isLoading" class="flex justify-center q-py-md">
        <q-spinner-dots color="primary" size="2em" />
      </div>

      <!-- Нет комнаты -->
      <div v-else-if="!roomStore.hasRoom" class="text-center q-py-md">
        <q-icon name="info" color="orange" size="3em" class="q-mb-sm" />
        <div class="text-subtitle1 text-grey-7">
          {{ roomStore.error || 'Комната не назначена' }}
        </div>
        <q-btn
          flat
          color="primary"
          icon="refresh"
          label="Проверить снова"
          @click="roomStore.refreshRoom()"
          class="q-mt-sm"
        />
      </div>

      <!-- Информация о комнате -->
      <div v-else-if="roomStore.roomInfo" class="room-details">
        <!-- Основная информация -->
        <div class="info-row">
          <q-icon name="meeting_room" color="primary" />
          <div class="info-content">
            <div class="info-label">Комната</div>
            <div class="info-value">
              {{ roomStore.roomInfo.room.fullNumber }}
              <q-chip
                v-if="roomStore.roomInfo.room.isFemale"
                size="sm"
                color="pink"
                text-color="white"
                icon="female"
                label="Для девушек"
                dense
                class="q-ml-xs"
              />
              <q-chip
                v-if="roomStore.roomInfo.room.isReserved"
                size="sm"
                color="orange"
                text-color="white"
                icon="lock"
                label="Резерв"
                dense
                class="q-ml-xs"
              />
            </div>
          </div>
        </div>

        <div class="info-row">
          <q-icon name="hotel" color="primary" />
          <div class="info-content">
            <div class="info-label">Койка</div>
            <div class="info-value">{{ roomStore.roomInfo.bed.number }}</div>
          </div>
        </div>

        <div class="info-row">
          <q-icon name="layers" color="primary" />
          <div class="info-content">
            <div class="info-label">Этаж</div>
            <div class="info-value">{{ roomStore.roomInfo.floor.number }}</div>
          </div>
        </div>

        <div class="info-row">
          <q-icon name="business" color="primary" />
          <div class="info-content">
            <div class="info-label">Общежитие</div>
            <div class="info-value">{{ roomStore.roomInfo.dormitory.name }}</div>
          </div>
        </div>

        <div class="info-row">
          <q-icon name="location_on" color="primary" />
          <div class="info-content">
            <div class="info-label">Адрес</div>
            <div class="info-value">{{ roomStore.roomInfo.dormitory.address }}</div>
          </div>
        </div>

        <div class="info-row">
          <q-icon name="event" color="primary" />
          <div class="info-content">
            <div class="info-label">Дата заселения</div>
            <div class="info-value">{{ formatDate(roomStore.roomInfo.bed.assignedAt) }}</div>
          </div>
        </div>

        <!-- Соседи по комнате -->
        <q-separator class="q-my-md" />

        <div class="text-subtitle1 text-primary q-mb-sm flex items-center">
          <q-icon name="people" class="q-mr-sm" />
          Соседи по комнате ({{ roomStore.roomInfo.roommates.length }}/{{
            roomStore.roomInfo.room.bedCount
          }})
        </div>

        <div class="roommates-list">
          <div
            v-for="roommate in roomStore.roomInfo.roommates"
            :key="roommate.bed_number"
            class="roommate-item"
          >
            <q-avatar
              :color="roommate.is_occupied ? 'green' : 'grey-5'"
              text-color="white"
              size="md"
              class="q-mr-sm"
            >
              <q-icon :name="roommate.is_occupied ? 'person' : 'person_off'" />
            </q-avatar>

            <div class="roommate-info">
              <div class="roommate-name">
                {{ roommate.student_name }}
              </div>
              <div class="roommate-details">
                <span class="bed-label">Койка {{ roommate.bed_number }}</span>
                <span v-if="roommate.is_occupied && roommate.group_name" class="group-label">
                  • {{ roommate.group_name }}
                </span>
                <span v-if="roommate.is_occupied && roommate.course" class="course-label">
                  • {{ roommate.course }} курс
                </span>
              </div>
            </div>

            <q-chip
              :color="roommate.is_occupied ? 'green' : 'grey'"
              :text-color="roommate.is_occupied ? 'white' : 'black'"
              :label="roommate.is_occupied ? 'Занято' : 'Свободно'"
              size="sm"
              dense
            />
          </div>
        </div>
      </div>
    </q-card-section>

    <!-- Кнопка обновления -->
    <q-card-actions v-if="roomStore.hasRoom" align="right">
      <q-btn
        flat
        color="primary"
        icon="refresh"
        label="Обновить"
        @click="roomStore.refreshRoom()"
        :loading="roomStore.isLoading"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoomStore } from 'src/stores/room-store';

const roomStore = useRoomStore();

// Форматирование даты
function formatDate(dateString: string): string {
  if (!dateString) return 'Не указано';

  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Загружаем информацию о комнате при монтировании компонента
onMounted(() => {
  void roomStore.fetchMyRoom();
});
</script>

<style scoped>
.room-info-card {
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.room-details {
  space-y: 12px;
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px 0;
}

.info-content {
  flex: 1;
  min-width: 0;
}

.info-label {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 2px;
}

.info-value {
  font-size: 1rem;
  font-weight: 500;
  color: #1f2937;
  word-wrap: break-word;
}

.roommates-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.roommate-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background-color: #f9fafb;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.roommate-info {
  flex: 1;
  min-width: 0;
}

.roommate-name {
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 4px;
}

.roommate-details {
  font-size: 0.875rem;
  color: #6b7280;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.bed-label,
.group-label,
.course-label {
  white-space: nowrap;
}

@media (max-width: 600px) {
  .info-row {
    gap: 8px;
    padding: 6px 0;
  }

  .roommate-item {
    padding: 8px;
  }

  .roommate-details {
    flex-direction: column;
    gap: 2px;
  }
}
</style>
