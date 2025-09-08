import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { rollCallAPI } from 'src/services/api';

// Интерфейсы для данных переклички
export interface RollCallSession {
  id: string;
  dormitory_id: string;
  supervisor_id: string;
  session_date: string;
  session_time: string;
  completed_at?: string;
  is_completed: boolean;
  total_students: number;
  present_count: number;
  absent_count: number;
  late_count: number;
  excused_count: number;
  unknown_count: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface RollCallStudent {
  record_id: string;
  student_id: string;
  status: 'unknown' | 'present' | 'absent' | 'late' | 'excused';
  marked_at?: string;
  marked_by?: string;
  notes?: string;
  room_number: string;
  floor_number: number;
  first_name: string;
  last_name: string;
  student_number: string;
  course: number;
  group_name?: string;
  phone?: string;
}

export interface RollCallStudentsResponse {
  students: RollCallStudent[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface RollCallHistory {
  sessions: Array<{
    id: string;
    session_date: string;
    session_time: string;
    is_completed: boolean;
    total_students: number;
    present_count: number;
    absent_count: number;
    late_count: number;
    excused_count: number;
    unknown_count: number;
    attendance_rate: number;
    dormitory_name: string;
    notes?: string;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface RollCallStatistics {
  overall: {
    total_sessions: number;
    completed_sessions: number;
    avg_attendance_rate: number;
    total_checks: number;
    total_present: number;
    total_absent: number;
  };
  weekdays: Array<{
    day_of_week: number;
    day_name: string;
    sessions_count: number;
    avg_attendance: number;
  }>;
  absentStudents: Array<{
    first_name: string;
    last_name: string;
    student_number: string;
    room_number: string;
    absent_count: number;
    total_checks: number;
    absent_rate: number;
  }>;
}

export const useRealRollCallStore = defineStore('realRollCall', () => {
  // State
  const currentSession = ref<RollCallSession | null>(null);
  const students = ref<RollCallStudent[]>([]);
  const pagination = ref({
    page: 1,
    limit: 50, // Лимит по умолчанию 50
    total: 0,
    pages: 0,
  });
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Фильтры
  const searchQuery = ref('');
  const filterStatus = ref<'all' | 'unknown' | 'present' | 'absent' | 'late' | 'excused'>('all');

  // Getters
  const filteredStudents = computed(() => {
    let filtered = students.value;

    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase();
      filtered = filtered.filter(
        (student) =>
          student.first_name.toLowerCase().includes(query) ||
          student.last_name.toLowerCase().includes(query) ||
          student.student_number.toLowerCase().includes(query) ||
          student.room_number.toLowerCase().includes(query),
      );
    }

    if (filterStatus.value !== 'all') {
      filtered = filtered.filter((student) => student.status === filterStatus.value);
    }

    // Сортируем по комнатам, затем по этажам, затем по фамилии
    return filtered.sort((a, b) => {
      // Сначала по номеру комнаты
      const roomComparison = a.room_number.localeCompare(b.room_number, 'ru', {
        numeric: true,
        sensitivity: 'base',
      });
      if (roomComparison !== 0) return roomComparison;

      // Затем по этажу
      const floorComparison = a.floor_number - b.floor_number;
      if (floorComparison !== 0) return floorComparison;

      // Затем по фамилии
      return a.last_name.localeCompare(b.last_name, 'ru');
    });
  });

  const presentStudents = computed(() => students.value.filter((s) => s.status === 'present'));

  const absentStudents = computed(() => students.value.filter((s) => s.status === 'absent'));

  const lateStudents = computed(() => students.value.filter((s) => s.status === 'late'));

  const excusedStudents = computed(() => students.value.filter((s) => s.status === 'excused'));

  const unknownStudents = computed(() => students.value.filter((s) => s.status === 'unknown'));

  const totalStudents = computed(() => students.value.length);

  const completionPercentage = computed(() => {
    if (totalStudents.value === 0) return 0;
    const checkedStudents =
      presentStudents.value.length +
      absentStudents.value.length +
      lateStudents.value.length +
      excusedStudents.value.length;
    return Math.round((checkedStudents / totalStudents.value) * 100);
  });

  const attendanceRate = computed(() => {
    if (totalStudents.value === 0) return 0;
    const attendingStudents = presentStudents.value.length + lateStudents.value.length;
    return Math.round((attendingStudents / totalStudents.value) * 100);
  });

  // Actions
  const startRollCall = async (): Promise<void> => {
    isLoading.value = true;
    error.value = null;

    try {
      // Получаем или создаем сегодняшнюю сессию
      const session = await rollCallAPI.getTodaySession();
      currentSession.value = session;

      // Загружаем студентов
      await loadStudents();
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Ошибка создания переклички';
      console.error('Ошибка создания переклички:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const loadStudents = async (page = 1): Promise<void> => {
    if (!currentSession.value) return;

    isLoading.value = true;
    error.value = null;

    try {
      const params: {
        search?: string;
        status?: string;
        page?: number;
        limit?: number;
      } = {
        page,
        limit: pagination.value.limit,
      };

      if (searchQuery.value) params.search = searchQuery.value;
      if (filterStatus.value !== 'all') params.status = filterStatus.value;

      const response: RollCallStudentsResponse = await rollCallAPI.getSessionStudents(
        currentSession.value.id,
        params,
      );

      students.value = response.students;
      pagination.value = response.pagination;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Ошибка загрузки студентов';
      console.error('Ошибка загрузки студентов:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const markStudent = async (
    recordId: string,
    status: 'present' | 'absent' | 'late' | 'excused',
    notes?: string,
  ): Promise<void> => {
    try {
      await rollCallAPI.updateStudentStatus(recordId, status, notes);

      // Обновляем локальное состояние
      const studentIndex = students.value.findIndex((s) => s.record_id === recordId);
      if (studentIndex !== -1) {
        const student = students.value[studentIndex];
        if (student) {
          student.status = status;
          student.notes = notes || '';
          student.marked_at = new Date().toISOString();

          // Автоматически перемещаем прошедших перекличку студентов в конец списка
          // Перемещаем всех студентов, которые прошли перекличку
          if (
            status === 'present' ||
            status === 'absent' ||
            status === 'late' ||
            status === 'excused'
          ) {
            // Удаляем студента из текущей позиции
            students.value.splice(studentIndex, 1);
            // Добавляем в конец списка
            students.value.push(student);
          }
        }
      }

      // Обновляем счетчики сессии
      if (currentSession.value) {
        await refreshSession();
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Ошибка отметки студента';
      console.error('Ошибка отметки студента:', err);
      throw err;
    }
  };

  const completeRollCall = async (notes?: string): Promise<void> => {
    if (!currentSession.value) return;

    isLoading.value = true;
    error.value = null;

    try {
      await rollCallAPI.completeSession(currentSession.value.id, notes);

      // Обновляем локальное состояние
      currentSession.value.is_completed = true;
      currentSession.value.completed_at = new Date().toISOString();
      currentSession.value.notes = notes || '';
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Ошибка завершения переклички';
      console.error('Ошибка завершения переклички:', err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  const refreshSession = async (): Promise<void> => {
    try {
      const session = await rollCallAPI.getTodaySession();
      currentSession.value = session;
    } catch (err) {
      console.error('Ошибка обновления сессии:', err);
    }
  };

  const getHistory = async (page = 1, limit = 10): Promise<RollCallHistory> => {
    try {
      return await rollCallAPI.getHistory({ page, limit });
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Ошибка получения истории';
      console.error('Ошибка получения истории:', err);
      throw err;
    }
  };

  const getStatistics = async (period = '30'): Promise<RollCallStatistics> => {
    try {
      return await rollCallAPI.getStatistics(period);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Ошибка получения статистики';
      console.error('Ошибка получения статистики:', err);
      throw err;
    }
  };

  const clearData = (): void => {
    currentSession.value = null;
    students.value = [];
    pagination.value = {
      page: 1,
      limit: 50,
      total: 0,
      pages: 0,
    };
    error.value = null;
    searchQuery.value = '';
    filterStatus.value = 'all';
  };

  const setSearchQuery = (query: string): void => {
    searchQuery.value = query;
    // Сбрасываем на первую страницу при изменении поиска
    pagination.value.page = 1;
  };

  const setFilterStatus = (
    status: 'all' | 'unknown' | 'present' | 'absent' | 'late' | 'excused',
  ): void => {
    filterStatus.value = status;
    // Сбрасываем на первую страницу при изменении фильтра
    pagination.value.page = 1;
  };

  const clearFilters = (): void => {
    searchQuery.value = '';
    filterStatus.value = 'all';
    // Сбрасываем на первую страницу при очистке фильтров
    pagination.value.page = 1;
  };

  return {
    // State
    currentSession,
    students,
    pagination,
    isLoading,
    error,
    searchQuery,
    filterStatus,

    // Getters
    filteredStudents,
    presentStudents,
    absentStudents,
    lateStudents,
    excusedStudents,
    unknownStudents,
    totalStudents,
    completionPercentage,
    attendanceRate,

    // Actions
    startRollCall,
    loadStudents,
    markStudent,
    completeRollCall,
    refreshSession,
    getHistory,
    getStatistics,
    clearData,
    setSearchQuery,
    setFilterStatus,
    clearFilters,
  };
});
