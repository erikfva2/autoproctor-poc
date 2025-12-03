import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TestAttemptService {
  private readonly STORAGE_KEY = 'ap_test_attempt_id';

  constructor() { }

  /**
   * Generates a unique test attempt ID using random string generation
   * Format matches AutoProctor playground: Math.random().toString(36).slice(2, 7)
   */
  generateTestAttemptId(): string {
    const testAttemptId = Math.random().toString(36).slice(2, 7);
    this.saveTestAttemptId(testAttemptId);
    return testAttemptId;
  }

  /**
   * Gets existing test attempt ID or generates a new one
   * Useful for maintaining continuity across page refreshes
   */
  generateOrGetTestAttemptId(): string {
    const existing = this.getTestAttemptId();
    if (existing) {
      console.log('Reusing existing test attempt ID:', existing);
      return existing;
    }
    console.log('Generating new test attempt ID');
    return this.generateTestAttemptId();
  }

  /**
   * Saves the test attempt ID to session storage
   */
  private saveTestAttemptId(id: string): void {
    sessionStorage.setItem(this.STORAGE_KEY, id);
  }

  /**
   * Retrieves the current test attempt ID from session storage
   */
  getTestAttemptId(): string | null {
    return sessionStorage.getItem(this.STORAGE_KEY);
  }

  /**
   * Clears the test attempt ID from session storage
   */
  clearTestAttemptId(): void {
    sessionStorage.removeItem(this.STORAGE_KEY);
  }
}
