import { NativeModules, Platform } from 'react-native';

interface ErrorLog {
  timestamp: number;
  name: string;
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
}

export class CrashProtection {
  private static instance: CrashProtection;
  private errorLogs: ErrorLog[] = [];
  private maxLogs = 100;

  static getInstance(): CrashProtection {
    if (!CrashProtection.instance) {
      CrashProtection.instance = new CrashProtection();
    }
    return CrashProtection.instance;
  }

  initialize(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('error', this.handleError.bind(this));
      window.addEventListener('unhandledrejection', this.handleRejection.bind(this));
    }
  }

  private handleError(event: ErrorEvent): void {
    const errorLog: ErrorLog = {
      timestamp: Date.now(),
      name: 'UncaughtError',
      message: event.message,
      stack: event.error?.stack,
      context: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      },
    };

    this.log(errorLog);
    this.reportToNative(errorLog);
  }

  private handleRejection(event: PromiseRejectionEvent): void {
    const errorLog: ErrorLog = {
      timestamp: Date.now(),
      name: 'UnhandledPromiseRejection',
      message: event.reason?.message || String(event.reason),
      stack: event.reason?.stack,
    };

    this.log(errorLog);
    this.reportToNative(errorLog);
  }

  log(errorLog: ErrorLog): void {
    this.errorLogs.push(errorLog);

    if (this.errorLogs.length > this.maxLogs) {
      this.errorLogs = this.errorLogs.slice(-this.maxLogs);
    }

    console.error('[CrashProtection]', errorLog);
  }

  getErrorLogs(): ErrorLog[] {
    return [...this.errorLogs];
  }

  clearLogs(): void {
    this.errorLogs = [];
  }

  private reportToNative(errorLog: ErrorLog): void {
    if (Platform.OS === 'android' && NativeModules.CrashReporter) {
      NativeModules.CrashReporter.reportError(JSON.stringify(errorLog));
    }
  }

  async getReplayableLogs(sessionId: string): Promise<string> {
    const sessionLogs = this.errorLogs.filter(
      (log) => log.context?.sessionId === sessionId
    );

    return JSON.stringify(sessionLogs, null, 2);
  }
}

export const crashProtection = CrashProtection.getInstance();
crashProtection.initialize();
