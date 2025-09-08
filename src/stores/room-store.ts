import { defineStore } from 'pinia';
import { ref } from 'vue';
import { roomAPI } from 'src/services/api';

export interface Bed {
  id: string;
  number: string;
  assignedAt: string;
}

export interface Room {
  id: string;
  number: string;
  fullNumber: string;
  bedCount: number;
  isReserved: boolean;
  isFemale: boolean;
}

export interface Block {
  id: string;
  number: string;
}

export interface Floor {
  id: string;
  number: number;
}

export interface Dormitory {
  id: string;
  name: string;
  type: number;
  address: string;
}

export interface Roommate {
  bed_number: string;
  student_name: string;
  student_id?: string;
  course?: number;
  group_name?: string;
  is_occupied: boolean;
}

export interface RoomInfo {
  bed: Bed;
  room: Room;
  block?: Block | null;
  floor: Floor;
  dormitory: Dormitory;
  roommates: Roommate[];
}

export interface MyRoomResponse {
  hasRoom: boolean;
  message?: string;
  room?: RoomInfo;
}

export const useRoomStore = defineStore('room', () => {
  // State
  const roomInfo = ref<RoomInfo | null>(null);
  const hasRoom = ref(false);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Actions
  const fetchMyRoom = async (): Promise<void> => {
    isLoading.value = true;
    error.value = null;

    try {
      const response: MyRoomResponse = await roomAPI.getMyRoom();

      if (response.hasRoom && response.room) {
        roomInfo.value = response.room;
        hasRoom.value = true;
      } else {
        roomInfo.value = null;
        hasRoom.value = false;
        error.value = response.message || 'Студент не назначен на койку';
      }
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Ошибка получения информации о комнате';
      roomInfo.value = null;
      hasRoom.value = false;
      console.error('Ошибка загрузки информации о комнате:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const clearRoom = (): void => {
    roomInfo.value = null;
    hasRoom.value = false;
    error.value = null;
  };

  const refreshRoom = async (): Promise<void> => {
    await fetchMyRoom();
  };

  return {
    // State
    roomInfo,
    hasRoom,
    isLoading,
    error,

    // Actions
    fetchMyRoom,
    clearRoom,
    refreshRoom,
  };
});
