import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { supervisorAPI } from 'src/services/api';

export interface DormitoryInfo {
  id: string;
  name: string;
  type: string;
  address: string;
  maxFloors: number;
  description?: string;
  assignedAt: string;
  assignedBy: string;
}

export interface DormitoryStatistics {
  floors: {
    total: number;
    active: number;
  };
  rooms: {
    total: number;
    active: number;
    reserved: number;
  };
  beds: {
    total: number;
    active: number;
    occupied: number;
    available: number;
  };
  students: {
    total: number;
    active: number;
    violators: number;
  };
}

export interface Demographics {
  gender: Record<string, number>;
  courses: Record<string, number>;
}

export interface RecentAssignment {
  firstName: string;
  lastName: string;
  studentId: string;
  course: number;
  gender: string;
  roomNumber: string;
  floorNumber: number;
  assignedAt: string;
}

export interface SupervisorDashboard {
  dormitory: DormitoryInfo;
  statistics: DormitoryStatistics;
  demographics: Demographics;
  recentAssignments: RecentAssignment[];
}

export interface SupervisorStudent {
  id: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  studentId: string;
  course: number;
  gender: string;
  phone?: string;
  email?: string;
  isViolator: boolean;
  isActive: boolean;
  accommodation: {
    roomNumber: string;
    floorNumber: number;
    bedNumber: number;
    assignedAt: string;
  };
}

export interface StudentsResponse {
  students: SupervisorStudent[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const useSupervisorStore = defineStore('supervisor', () => {
  // State
  const dashboard = ref<SupervisorDashboard | null>(null);
  const students = ref<SupervisorStudent[]>([]);
  const pagination = ref({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const occupancyRate = computed(() => {
    if (!dashboard.value?.statistics.beds.total) return 0;
    return Math.round(
      (dashboard.value.statistics.beds.occupied / dashboard.value.statistics.beds.total) * 100,
    );
  });

  const availableBeds = computed(() => {
    return dashboard.value?.statistics.beds.available || 0;
  });

  const totalStudents = computed(() => {
    return dashboard.value?.statistics.students.total || 0;
  });

  const violatorCount = computed(() => {
    return dashboard.value?.statistics.students.violators || 0;
  });

  // Actions
  const fetchDashboard = async () => {
    isLoading.value = true;
    error.value = null;

    try {
      const data = await supervisorAPI.getSupervisorDashboard();
      dashboard.value = data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Ошибка загрузки дашборда';
      console.error('Ошибка загрузки дашборда:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const fetchStudents = async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    course?: number;
    gender?: string;
  }) => {
    isLoading.value = true;
    error.value = null;

    try {
      const data: StudentsResponse = await supervisorAPI.getSupervisorStudents(params);
      students.value = data.students;
      pagination.value = data.pagination;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Ошибка загрузки списка студентов';
      console.error('Ошибка загрузки списка студентов:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const refreshData = async () => {
    await Promise.all([fetchDashboard(), fetchStudents()]);
  };

  const clearData = () => {
    dashboard.value = null;
    students.value = [];
    pagination.value = {
      page: 1,
      limit: 20,
      total: 0,
      pages: 0,
    };
    error.value = null;
  };

  return {
    // State
    dashboard,
    students,
    pagination,
    isLoading,
    error,

    // Getters
    occupancyRate,
    availableBeds,
    totalStudents,
    violatorCount,

    // Actions
    fetchDashboard,
    fetchStudents,
    refreshData,
    clearData,
  };
});
