import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { TestAttemptService } from './test-attempt.service';
import { environment } from '../../../environments/environment';

// Declare the global AutoProctor class loaded via script tag
declare const AutoProctor: any;

@Injectable({
  providedIn: 'root'
})
export class AutoProctorService {
  private apInstance: any = null;


  constructor(
    private authService: AuthService,
    private testAttemptService: TestAttemptService
  ) { }

  /**
   * Initializes the AutoProctor SDK with generated credentials
   */
  async initializeProctoring(): Promise<void> {
    try {
      // Wait for SDK to load
      await this.waitForSdk();

      // 1. Generate or Get Test Attempt ID (reuse if exists)
      const testAttemptId = this.testAttemptService.generateOrGetTestAttemptId();
      console.log('Test Attempt ID:', testAttemptId);

      // 2. Generate Credentials
      const credentials = this.authService.getCredentials(testAttemptId);
      console.log('Generated Credentials:', credentials);

      // 3. Create AutoProctor Instance
      this.apInstance = new AutoProctor(credentials);

      console.log('AutoProctor instance created');
      console.log('Initialization complete, isLoading should be set to false by component');

    } catch (error) {
      console.error('Failed to initialize AutoProctor:', error);
      throw error;
    }
  }

  private waitForSdk(timeout = 10000): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof AutoProctor !== 'undefined') {
        resolve();
        return;
      }

      const startTime = Date.now();
      const interval = setInterval(() => {
        if (typeof AutoProctor !== 'undefined') {
          clearInterval(interval);
          resolve();
        } else if (Date.now() - startTime > timeout) {
          clearInterval(interval);
          reject(new Error('AutoProctor SDK load timeout'));
        }
      }, 100);
    });
  }

  /**
   * Starts the proctoring session
   */
  async startProctoring(): Promise<void> {
    if (!this.apInstance) {
      const errorMsg = 'AutoProctor instance not initialized';
      console.error(errorMsg);
      window.dispatchEvent(new CustomEvent('apError', { 
        detail: { message: errorMsg } 
      }));
      return;
    }
    
    try {
      // Configure Proctoring Options (matching playground demo structure)
      const proctoringOptions = {
        trackingOptions: {
          audio: environment.features.audioMonitoring,
          numHumans: environment.features.multipleFaceDetection,
          tabSwitch: environment.features.tabSwitchingDetection,
          photosAtRandom: false,
          detectMultipleScreens: false,
          forceFullScreen: false,
          auxiliaryDevice: false,
          recordSession: false
        },
        showHowToVideo: false
      };

      // Setup Proctoring immediately before starting
      console.log('Calling apInstance.setup with options:', proctoringOptions);
      await this.apInstance.setup(proctoringOptions);
      console.log('AutoProctor setup complete');

      this.apInstance.start();
    } catch (error) {
      const errorMsg = 'Failed to start proctoring';
      console.error(errorMsg, error);
      window.dispatchEvent(new CustomEvent('apError', { 
        detail: { message: errorMsg, error } 
      }));
    }
  }

  /**
   * Stops the proctoring session
   */
  stopProctoring(): void {
    if (!this.apInstance) {
      console.warn('AutoProctor instance not initialized, nothing to stop');
      return;
    }
    
    try {
      this.apInstance.stop();
      this.testAttemptService.clearTestAttemptId();
    } catch (error) {
      const errorMsg = 'Failed to stop proctoring';
      console.error(errorMsg, error);
      window.dispatchEvent(new CustomEvent('apError', { 
        detail: { message: errorMsg, error } 
      }));
    }
  }

  /**
   * Checks if proctoring is initialized
   */
  isInitialized(): boolean {
    return !!this.apInstance;
  }



  /**
   * Display the proctoring report
   * Based on playground demo pattern
   */
  displayReport(): void {
    if (this.apInstance) {
      const reportOptions = {
        groupReportsIntoTabs: true,
        userDetails: {
          name: 'Test User',
          email: 'test@example.com'
        }
      };
      this.apInstance.showReport(reportOptions);
    }
  }
}
