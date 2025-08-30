import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { LocalStorage, Notify } from 'quasar';

export interface Student {
  id: string;
  name: string;
  room: string;
  dormitory: string;
  status: 'present' | 'absent' | 'unknown';
  lastChecked?: Date;
  notes?: string;
  phone?: string;
  course?: number;
  group?: string;
}

export interface RollCallSession {
  id: string;
  date: Date;
  dormitory: string;
  supervisorId: string;
  supervisorName: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  unknownCount: number;
  isCompleted: boolean;
  students: Student[];
}

export const useRollCallStore = defineStore('rollCall', () => {
  // State
  const students = ref<Student[]>([]);
  const currentSession = ref<RollCallSession | null>(null);
  const rollCallHistory = ref<RollCallSession[]>([]);
  const isLoading = ref(false);
  const searchQuery = ref('');
  const filterStatus = ref<'all' | 'present' | 'absent' | 'unknown'>('all');
  const filterRoom = ref('');

  // Getters
  const filteredStudents = computed(() => {
    let filtered = students.value;

    // Поиск по имени
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase();
      filtered = filtered.filter(
        (student) =>
          student.name.toLowerCase().includes(query) ||
          student.room.includes(query) ||
          student.group?.toLowerCase().includes(query),
      );
    }

    // Фильтр по статусу
    if (filterStatus.value !== 'all') {
      filtered = filtered.filter((student) => student.status === filterStatus.value);
    }

    // Фильтр по комнате
    if (filterRoom.value) {
      filtered = filtered.filter((student) => student.room.includes(filterRoom.value));
    }

    return filtered;
  });

  const presentStudents = computed(() => students.value.filter((s) => s.status === 'present'));

  const absentStudents = computed(() => students.value.filter((s) => s.status === 'absent'));

  const unknownStudents = computed(() => students.value.filter((s) => s.status === 'unknown'));

  const totalStudents = computed(() => students.value.length);

  const completionPercentage = computed(() => {
    if (totalStudents.value === 0) return 0;
    const checkedStudents = presentStudents.value.length + absentStudents.value.length;
    return Math.round((checkedStudents / totalStudents.value) * 100);
  });

  // Actions
  const initializeDemoData = () => {
    // Демо данные студентов
    const demoStudents: Student[] = [
      {
        id: '1',
        name: 'Иванов Алексей Петрович',
        room: '101',
        dormitory: 'Общежитие №1',
        status: 'unknown',
        phone: '+7 (999) 123-45-67',
        course: 2,
        group: 'ИТ-21',
      },
      {
        id: '2',
        name: 'Петрова Мария Сергеевна',
        room: '102',
        dormitory: 'Общежитие №1',
        status: 'unknown',
        phone: '+7 (999) 234-56-78',
        course: 1,
        group: 'ЭК-22',
      },
      {
        id: '3',
        name: 'Сидоров Дмитрий Александрович',
        room: '103',
        dormitory: 'Общежитие №1',
        status: 'unknown',
        phone: '+7 (999) 345-67-89',
        course: 3,
        group: 'МТ-20',
      },
      {
        id: '4',
        name: 'Козлова Елена Викторовна',
        room: '104',
        dormitory: 'Общежитие №1',
        status: 'unknown',
        phone: '+7 (999) 456-78-90',
        course: 2,
        group: 'ИТ-21',
      },
      {
        id: '5',
        name: 'Морозов Игорь Николаевич',
        room: '105',
        dormitory: 'Общежитие №1',
        status: 'unknown',
        phone: '+7 (999) 567-89-01',
        course: 4,
        group: 'ПР-19',
      },
      {
        id: '6',
        name: 'Новикова Анна Дмитриевна',
        room: '106',
        dormitory: 'Общежитие №1',
        status: 'unknown',
        phone: '+7 (999) 678-90-12',
        course: 1,
        group: 'ЭК-22',
      },
      {
        id: '7',
        name: 'Волков Сергей Андреевич',
        room: '201',
        dormitory: 'Общежитие №1',
        status: 'unknown',
        phone: '+7 (999) 789-01-23',
        course: 3,
        group: 'МТ-20',
      },
      {
        id: '8',
        name: 'Лебедева Ольга Ивановна',
        room: '202',
        dormitory: 'Общежитие №1',
        status: 'unknown',
        phone: '+7 (999) 890-12-34',
        course: 2,
        group: 'ИТ-21',
      },
    ];

    students.value = demoStudents;
    saveToLocalStorage();
  };

  const startRollCall = (supervisorId: string, supervisorName: string, dormitory: string) => {
    currentSession.value = {
      id: Date.now().toString(),
      date: new Date(),
      dormitory,
      supervisorId,
      supervisorName,
      totalStudents: students.value.length,
      presentCount: 0,
      absentCount: 0,
      unknownCount: students.value.length,
      isCompleted: false,
      students: [...students.value],
    };

    // Сбрасываем статусы всех студентов
    students.value.forEach((student) => {
      student.status = 'unknown';
      delete student.lastChecked;
      student.notes = '';
    });

    saveToLocalStorage();

    Notify.create({
      type: 'positive',
      message: 'Перекличка начата',
      position: 'top',
    });
  };

  const markStudent = (studentId: string, status: 'present' | 'absent', notes?: string) => {
    const student = students.value.find((s) => s.id === studentId);
    if (student) {
      student.status = status;
      student.lastChecked = new Date();
      student.notes = notes || '';

      // Обновляем текущую сессию
      if (currentSession.value) {
        const sessionStudent = currentSession.value.students.find((s) => s.id === studentId);
        if (sessionStudent) {
          sessionStudent.status = status;
          sessionStudent.lastChecked = new Date();
          sessionStudent.notes = notes || '';
        }

        // Пересчитываем статистику
        updateSessionStats();
      }

      saveToLocalStorage();
    }
  };

  const completeRollCall = () => {
    if (currentSession.value) {
      currentSession.value.isCompleted = true;
      rollCallHistory.value.push({ ...currentSession.value });

      Notify.create({
        type: 'positive',
        message: 'Перекличка завершена',
        position: 'top',
      });
    }
    currentSession.value = null;
    saveToLocalStorage();
  };

  const updateSessionStats = () => {
    if (currentSession.value) {
      currentSession.value.presentCount = presentStudents.value.length;
      currentSession.value.absentCount = absentStudents.value.length;
      currentSession.value.unknownCount = unknownStudents.value.length;
    }
  };

  const setSearchQuery = (query: string) => {
    searchQuery.value = query;
  };

  const setFilterStatus = (status: 'all' | 'present' | 'absent' | 'unknown') => {
    filterStatus.value = status;
  };

  const setFilterRoom = (room: string) => {
    filterRoom.value = room;
  };

  const clearFilters = () => {
    searchQuery.value = '';
    filterStatus.value = 'all';
    filterRoom.value = '';
  };

  const saveToLocalStorage = () => {
    LocalStorage.set('students', students.value);
    LocalStorage.set('currentSession', currentSession.value);
    LocalStorage.set('rollCallHistory', rollCallHistory.value);
  };

  const loadFromLocalStorage = () => {
    const savedStudents = LocalStorage.getItem('students');
    const savedSession = LocalStorage.getItem('currentSession');
    const savedHistory = LocalStorage.getItem('rollCallHistory');

    if (savedStudents && Array.isArray(savedStudents) && savedStudents.length > 0) {
      students.value = savedStudents as Student[];
    } else {
      initializeDemoData();
    }

    if (savedSession) {
      currentSession.value = savedSession as RollCallSession;
    }

    if (savedHistory) {
      rollCallHistory.value = savedHistory as RollCallSession[];
    }
  };

  return {
    // State
    students,
    currentSession,
    rollCallHistory,
    isLoading,
    searchQuery,
    filterStatus,
    filterRoom,

    // Getters
    filteredStudents,
    presentStudents,
    absentStudents,
    unknownStudents,
    totalStudents,
    completionPercentage,

    // Actions
    initializeDemoData,
    startRollCall,
    markStudent,
    completeRollCall,
    updateSessionStats,
    setSearchQuery,
    setFilterStatus,
    setFilterRoom,
    clearFilters,
    saveToLocalStorage,
    loadFromLocalStorage,
  };
});
