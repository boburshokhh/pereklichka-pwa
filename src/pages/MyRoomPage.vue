<template>
  <q-page class="my-room-page">
    <div class="container">
      <!-- Заголовок -->
      <div class="page-header">
        <h1 class="page-title">Моя комната</h1>
        <p class="page-subtitle">Информация о вашем размещении в общежитии</p>
      </div>

      <!-- Компонент с информацией о комнате -->
      <RoomInfoCard />

      <!-- Дополнительная информация -->
      <q-card v-if="roomStore.hasRoom" class="info-card q-mt-md">
        <q-card-section>
          <div class="text-h6 text-primary q-mb-md flex items-center">
            <q-icon name="info" class="q-mr-sm" />
            Полезная информация
          </div>

          <div class="info-list">
            <div class="info-item">
              <q-icon name="schedule" color="primary" />
              <div>
                <div class="info-title">Время тишины</div>
                <div class="info-text">22:00 - 07:00 (будние дни), 23:00 - 09:00 (выходные)</div>
              </div>
            </div>

            <div class="info-item">
              <q-icon name="cleaning_services" color="primary" />
              <div>
                <div class="info-title">Уборка</div>
                <div class="info-text">Генеральная уборка проводится каждую субботу</div>
              </div>
            </div>

            <div class="info-item">
              <q-icon name="group" color="primary" />
              <div>
                <div class="info-title">Посетители</div>
                <div class="info-text">Посещение разрешено с 08:00 до 22:00</div>
              </div>
            </div>

            <div class="info-item">
              <q-icon name="support_agent" color="primary" />
              <div>
                <div class="info-title">Комендант</div>
                <div class="info-text">Обращайтесь к коменданту по любым вопросам проживания</div>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>

      <!-- Контакты -->
      <q-card v-if="roomStore.hasRoom" class="contacts-card q-mt-md">
        <q-card-section>
          <div class="text-h6 text-primary q-mb-md flex items-center">
            <q-icon name="contact_phone" class="q-mr-sm" />
            Контакты
          </div>

          <div class="contacts-list">
            <q-item class="contact-item">
              <q-item-section avatar>
                <q-avatar color="primary" text-color="white" icon="phone" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Служба охраны</q-item-label>
                <q-item-label caption>+7 (123) 456-78-90</q-item-label>
              </q-item-section>
            </q-item>

            <q-item class="contact-item">
              <q-item-section avatar>
                <q-avatar color="green" text-color="white" icon="medical_services" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Медицинский пункт</q-item-label>
                <q-item-label caption>+7 (123) 456-78-91</q-item-label>
              </q-item-section>
            </q-item>

            <q-item class="contact-item">
              <q-item-section avatar>
                <q-avatar color="orange" text-color="white" icon="build" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Хозяйственная служба</q-item-label>
                <q-item-label caption>+7 (123) 456-78-92</q-item-label>
              </q-item-section>
            </q-item>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { useRoomStore } from 'src/stores/room-store';
import RoomInfoCard from 'src/components/RoomInfoCard.vue';

const roomStore = useRoomStore();
</script>

<style scoped>
.my-room-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 16px;
}

.container {
  max-width: 600px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  color: white;
  margin-bottom: 24px;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 8px 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.page-subtitle {
  font-size: 1rem;
  opacity: 0.9;
  margin: 0;
}

.info-card,
.contacts-card {
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 12px;
  background-color: #f9fafb;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.info-title {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.info-text {
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.4;
}

.contacts-list {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
}

.contact-item {
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.contact-item:last-child {
  border-bottom: none;
}

@media (max-width: 600px) {
  .my-room-page {
    padding: 12px;
  }

  .page-title {
    font-size: 1.75rem;
  }

  .info-item {
    gap: 12px;
    padding: 10px;
  }
}
</style>
