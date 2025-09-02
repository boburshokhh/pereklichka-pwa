<template>
  <q-item
    :to="item.to"
    clickable
    v-ripple
    exact-active-class="bg-primary text-black"
    active-class="bg-grey-3"
    @click="$emit('click')"
  >
    <q-item-section avatar>
      <q-icon :name="item.icon" />
    </q-item-section>

    <q-item-section>
      <q-item-label>{{ item.label }}</q-item-label>
    </q-item-section>

    <q-item-section side v-if="item.badge">
      <q-badge :color="getBadgeColor(item.badge)" text-color="black" :label="item.badge" />
    </q-item-section>
  </q-item>
</template>

<script setup lang="ts">
interface NavigationItemProps {
  item: {
    label: string;
    icon: string;
    to: string;
    roles: string[];
    badge?: string | undefined;
  };
}

defineProps<NavigationItemProps>();
defineEmits<{
  click: [];
}>();

function getBadgeColor(badge: string): string {
  if (badge.includes('%')) {
    const percentage = parseInt(badge);
    if (percentage < 30) return 'red';
    if (percentage < 70) return 'orange';
    return 'green';
  }
  return 'primary';
}
</script>

<style scoped>
.q-item {
  border-radius: 8px;
  margin: 4px 8px;
  color: #000000; /* Черный цвет текста по умолчанию */
}

.q-item:hover {
  background-color: rgba(25, 118, 210, 0.1);
  color: #666666; /* Серый цвет текста при наведении */
}

/* Убеждаемся, что все текстовые элементы наследуют цвет */
.q-item .q-item__label,
.q-item .q-icon {
  color: inherit;
}
</style>
