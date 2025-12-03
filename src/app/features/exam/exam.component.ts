import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoProctorService } from '../../core/services/autoproctor.service';
import { TestAttemptService } from '../../core/services/test-attempt.service';
import { ExamQuestion, ExamAnswer } from '../../shared/models/exam.models';

@Component({
  selector: 'app-exam',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './exam.component.html',
  styleUrls: ['./exam.component.css']
})
export class ExamComponent implements OnInit, OnDestroy {
  testAttemptId: string | null = null;
  isLoading = false;
  error: string | null = null;
  isProctoringStarted = false;
  proctoringStatus = 'Not Proctoring';
  
  // Exam content
  examStarted = false;
  examCompleted = false;
  currentQuestionIndex = 0;
  questions: ExamQuestion[] = [
    {
      id: 1,
      question: 'What is the capital of France?',
      options: ['London', 'Berlin', 'Paris', 'Madrid'],
      correctAnswer: 2
    },
    {
      id: 2,
      question: 'Which planet is known as the Red Planet?',
      options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
      correctAnswer: 1
    },
    {
      id: 3,
      question: 'What is 2 + 2?',
      options: ['3', '4', '5', '6'],
      correctAnswer: 1
    },
    {
      id: 4,
      question: 'Who wrote "Romeo and Juliet"?',
      options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'],
      correctAnswer: 1
    },
    {
      id: 5,
      question: 'What is the largest ocean on Earth?',
      options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'],
      correctAnswer: 3
    }
  ];
  answers: ExamAnswer[] = [];

  private boundHandlers = {
    monitoringStarted: this.handleMonitoringStarted.bind(this),
    monitoringStopped: this.handleMonitoringStopped.bind(this),
    reportReady: this.handleReportReady.bind(this),
    error: this.handleError.bind(this)
  };

  constructor(
    private autoProctorService: AutoProctorService,
    private testAttemptService: TestAttemptService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    this.isLoading = true;
    try {
      // Setup event listeners
      this.setupEventListeners();

      // Initialize AutoProctor
      await this.autoProctorService.initializeProctoring();
      this.testAttemptId = this.testAttemptService.getTestAttemptId();
      this.isLoading = false;
      this.cdr.detectChanges(); // Manually trigger change detection
    } catch (err) {
      this.error = 'Failed to initialize proctoring. Please check console for details.';
      this.isLoading = false;
      console.error(err);
    }
  }

  private setupEventListeners(): void {
    window.addEventListener('apMonitoringStarted', this.boundHandlers.monitoringStarted);
    window.addEventListener('apMonitoringStopped', this.boundHandlers.monitoringStopped);
    window.addEventListener('apReportReady', this.boundHandlers.reportReady);
    window.addEventListener('apError', this.boundHandlers.error);
  }

  private handleMonitoringStarted(event: Event): void {
    console.log('Component: Monitoring started', event);
    this.isProctoringStarted = true;
    this.examStarted = true; // Only start exam when proctoring is confirmed
    this.proctoringStatus = 'Proctoring...';
    this.cdr.detectChanges();
  }

  private handleMonitoringStopped(event: Event): void {
    console.log('Component: Monitoring stopped', event);
    this.isProctoringStarted = false;
    this.proctoringStatus = 'Not Proctoring';
    this.autoProctorService.displayReport();
    this.cdr.detectChanges();
  }

  private handleReportReady(event: Event): void {
    console.log('Component: Report ready', event);
    // Report is displayed by the AutoProctor SDK via displayReport()
    // This event allows for additional UI updates if needed
    this.cdr.detectChanges();
  }

  private handleError(event: any): void {
    console.error('Component: AutoProctor error', event.detail);
    this.error = event.detail?.message || 'An error occurred during proctoring';
    this.cdr.detectChanges();
  }

  get currentQuestion(): ExamQuestion | null {
    return this.questions[this.currentQuestionIndex] || null;
  }

  get progress(): number {
    return ((this.currentQuestionIndex + 1) / this.questions.length) * 100;
  }

  get answeredCount(): number {
    return this.answers.length;
  }

  isAnswered(questionId: number): boolean {
    return this.answers.some(a => a.questionId === questionId);
  }

  getSelectedAnswer(questionId: number): number | null {
    const answer = this.answers.find(a => a.questionId === questionId);
    return answer ? answer.selectedOption : null;
  }

  getOptionLabel(index: number): string {
    return String.fromCharCode(65 + index);
  }

  startExam() {
    this.autoProctorService.startProctoring();
    // examStarted will be set to true in handleMonitoringStarted
    // This ensures questions are only shown after proctoring is verified
  }

  selectAnswer(optionIndex: number) {
    if (!this.currentQuestion) return;

    const existingAnswerIndex = this.answers.findIndex(
      a => a.questionId === this.currentQuestion!.id
    );

    const answer: ExamAnswer = {
      questionId: this.currentQuestion.id,
      selectedOption: optionIndex,
      timestamp: new Date()
    };

    if (existingAnswerIndex >= 0) {
      this.answers[existingAnswerIndex] = answer;
    } else {
      this.answers.push(answer);
    }
  }

  nextQuestion() {
    if (this.currentQuestionIndex < this.questions.length - 1) {
      this.currentQuestionIndex++;
    }
  }

  previousQuestion() {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
    }
  }

  completeExam() {
    this.examCompleted = true;
    this.autoProctorService.stopProctoring();
    // State will be updated by apMonitoringStopped event
  }

  stopExam() {
    this.autoProctorService.stopProctoring();
    // State will be updated by apMonitoringStopped event
  }

  ngOnDestroy() {
    // Cleanup event listeners
    window.removeEventListener('apMonitoringStarted', this.boundHandlers.monitoringStarted);
    window.removeEventListener('apMonitoringStopped', this.boundHandlers.monitoringStopped);
    window.removeEventListener('apReportReady', this.boundHandlers.reportReady);
    window.removeEventListener('apError', this.boundHandlers.error);

    // Cleanup service
    this.autoProctorService.stopProctoring();

  }
}
