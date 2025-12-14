import api from './api';
import { API_ENDPOINTS } from '@/constants/api';

// Types
export interface Course {
  id: number;
  title: string;
  description?: string;
  created_at: string;
  lessons_count?: number;
}

export interface Lesson {
  id: number;
  course: number;
  title: string;
  content?: string;
  video_url?: string;
  order: number;
}

export interface Enrollment {
  id: number;
  user: number;
  course: number;
  course_title?: string;
  enrolled_at: string;
}

export interface Certificate {
  id: number;
  user: number;
  course: number;
  course_title?: string;
  issued_at: string;
}

export interface CourseProgress {
  course: string;
  completed_lessons: number;
  total_lessons: number;
  progress_percent: number;
}

export interface CourseListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Course[];
}

export interface LessonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Lesson[];
}

export interface EnrollmentListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Enrollment[];
}

export interface CertificateListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Certificate[];
}

/**
 * Get all courses
 */
export const getCourses = async (page: number = 1): Promise<CourseListResponse> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.LEARNING.COURSES}?page=${page}`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get courses',
    };
  }
};

/**
 * Get course by ID
 */
export const getCourseById = async (courseId: number): Promise<Course> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.LEARNING.COURSES}${courseId}/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get course',
    };
  }
};

/**
 * Get lessons for a course
 */
export const getCourseLessons = async (courseId: number): Promise<Lesson[]> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.LEARNING.LESSONS}?course=${courseId}`);
    return response.data.results || response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get lessons',
    };
  }
};

/**
 * Get lesson by ID
 */
export const getLessonById = async (lessonId: number): Promise<Lesson> => {
  try {
    const response = await api.get(`${API_ENDPOINTS.LEARNING.LESSONS}${lessonId}/`);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get lesson',
    };
  }
};

/**
 * Get user's enrollments
 */
export const getMyEnrollments = async (): Promise<Enrollment[]> => {
  try {
    const response = await api.get(API_ENDPOINTS.LEARNING.MY_ENROLLMENTS);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get enrollments',
    };
  }
};

/**
 * Enroll in a course
 */
export const enrollInCourse = async (courseId: number): Promise<Enrollment> => {
  try {
    const response = await api.post(API_ENDPOINTS.LEARNING.ENROLLMENTS, { course: courseId });
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to enroll',
    };
  }
};

/**
 * Get progress for a course
 */
export const getCourseProgress = async (courseId: number): Promise<CourseProgress> => {
  try {
    const response = await api.get(API_ENDPOINTS.LEARNING.COURSE_PROGRESS(courseId));
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get progress',
    };
  }
};

/**
 * Mark lesson as complete
 */
export const completeLesson = async (lessonId: number): Promise<{ detail: string }> => {
  try {
    const response = await api.post(API_ENDPOINTS.LEARNING.COMPLETE_LESSON(lessonId));
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to complete lesson',
    };
  }
};

/**
 * Request certificate for completed course
 */
export const issueCertificate = async (courseId: number): Promise<{ detail: string; certificate_id: number; course: string }> => {
  try {
    const response = await api.post(API_ENDPOINTS.LEARNING.ISSUE_CERTIFICATE(courseId));
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to issue certificate',
    };
  }
};

/**
 * Get user's certificates
 */
export const getMyCertificates = async (): Promise<CertificateListResponse> => {
  try {
    const response = await api.get(API_ENDPOINTS.LEARNING.CERTIFICATES);
    return response.data;
  } catch (error: any) {
    throw {
      message: error.response?.data?.detail || error.message || 'Failed to get certificates',
    };
  }
};

