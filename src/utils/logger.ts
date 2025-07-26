import { APP_CONFIG } from '../config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogMessage {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
}

class Logger {
  private static instance: Logger;
  private logs: LogMessage[] = [];
  private readonly maxLogs = 1000;
  
  private constructor() {
    // Private constructor for singleton
  }
  
  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }
  
  private formatTimestamp(): string {
    return new Date().toISOString();
  }
  
  private log(level: LogLevel, message: string, data?: unknown) {
    const logMessage: LogMessage = {
      level,
      message,
      timestamp: this.formatTimestamp(),
      data
    };
    
    // Add to in-memory logs
    this.logs.push(logMessage);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }
    
    // Console output
    const prefix = `[${logMessage.timestamp}] [${level.toUpperCase()}]`;
    switch (level) {
      case 'debug':
        if (APP_CONFIG.development.debug) {
          console.debug(prefix, message, data || '');
        }
        break;
      case 'info':
        console.info(prefix, message, data || '');
        break;
      case 'warn':
        console.warn(prefix, message, data || '');
        break;
      case 'error':
        console.error(prefix, message, data || '');
        break;
    }
  }
  
  debug(message: string, data?: unknown) {
    this.log('debug', message, data);
  }
  
  info(message: string, data?: unknown) {
    this.log('info', message, data);
  }
  
  warn(message: string, data?: unknown) {
    this.log('warn', message, data);
  }
  
  error(message: string, data?: unknown) {
    this.log('error', message, data);
  }
  
  getLogs(level?: LogLevel): LogMessage[] {
    return level 
      ? this.logs.filter(log => log.level === level)
      : [...this.logs];
  }
  
  clearLogs() {
    this.logs = [];
  }
  
  // Export logs to file
  async exportLogs(filePath: string): Promise<void> {
    const fs = require('fs').promises;
    const logContent = this.logs
      .map(log => `[${log.timestamp}] [${log.level.toUpperCase()}] ${log.message}${log.data ? ` ${JSON.stringify(log.data)}` : ''}`)
      .join('\n');
    
    await fs.writeFile(filePath, logContent, 'utf8');
  }
}

export const logger = Logger.getInstance();

// Helper function to log errors with stack traces
export function logError(error: unknown, context?: string) {
  if (error instanceof Error) {
    logger.error(
      context ? `${context}: ${error.message}` : error.message,
      { stack: error.stack }
    );
  } else {
    logger.error(
      context ? `${context}: Unknown error` : 'Unknown error',
      { error }
    );
  }
} 