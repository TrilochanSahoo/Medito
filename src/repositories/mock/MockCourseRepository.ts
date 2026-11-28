import type { Course, CourseSession } from '../../types/content';
import type { CourseRepository } from '../interfaces/repositories';
import { mockCourses } from './fixtures';

export class MockCourseRepository implements CourseRepository {
  async getCourses(): Promise<Course[]> {
    return mockCourses;
  }

  async getCourse(id: string): Promise<Course | null> {
    return mockCourses.find((item) => item.id === id) ?? null;
  }

  async getCourseProgress(courseId: string): Promise<{ courseId: string; completedSessionIds: string[] }> {
    return { courseId, completedSessionIds: [] };
  }

  async getResumeSession(courseId: string): Promise<CourseSession | null> {
    const course = mockCourses.find((item) => item.id === courseId);
    return course?.sessions[0] ?? null;
  }
}
