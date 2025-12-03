export interface AutoProctorCredentials {
  clientId: string;
  testAttemptId: string;
  hashedTestAttemptId: string;
}

export interface ProctoringOptions {
  camera: boolean;
  screenShare: boolean;
  userMedia: boolean;
  tabSwitch: boolean;
  copyPaste: boolean;
  aiProctoring: boolean;
  recordScreen: boolean;
  recordAudio: boolean;
  aiContinuousValidation: boolean;
  aiAnomalyThreshold: number;
  enableReportsDisplay: boolean;
  reportsContainerId: string;
}

export interface ReportOptions {
  groupReportsIntoTabs: boolean;
  userDetails: {
    name: string;
    email: string;
  };
}

export interface ProctoringSession {
  testAttemptId: string;
  startTime: Date;
  endTime?: Date;
  userDetails: {
    name: string;
    email: string;
  };
}
