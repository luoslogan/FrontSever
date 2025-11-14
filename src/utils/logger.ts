/**
 * 日志工具
 * 支持控制台输出和文件保存（通过API）
 * 使用 localStorage 持久化, 采用批量写入优化性能
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: any;
  url?: string;
  userAgent?: string;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // 内存中最多保存1000条日志
  private enableFileLog = false; // 是否启用文件日志（通过API）
  private storageKey = 'app_logs'; // localStorage key
  private saveTimer: number | null = null; // 批量保存定时器
  private saveDelay = 2000; // 批量保存延迟（2秒）
  private isInitialized = false; // 是否已初始化

  /**
   * 初始化: 从 localStorage 加载日志
   */
  private init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    // 异步加载, 不阻塞主线程
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
          // 使用 requestIdleCallback 延迟加载
          if ('requestIdleCallback' in window) {
            (window as any).requestIdleCallback(() => {
              try {
                const parsed = JSON.parse(stored) as LogEntry[];
                this.logs = parsed.slice(-this.maxLogs); // 只保留最新的
              } catch (e) {
                console.warn('Failed to load logs from localStorage:', e);
              }
            });
          } else {
            // 降级方案: 使用 setTimeout
            setTimeout(() => {
              try {
                const parsed = JSON.parse(stored) as LogEntry[];
                this.logs = parsed.slice(-this.maxLogs);
              } catch (e) {
                console.warn('Failed to load logs from localStorage:', e);
              }
            }, 100);
          }
        }
      } catch (e) {
        console.warn('Failed to access localStorage:', e);
      }
    }
  }

  /**
   * 批量保存到 localStorage (异步, 不阻塞主线程)
   */
  private scheduleSave() {
    // 清除之前的定时器
    if (this.saveTimer !== null) {
      clearTimeout(this.saveTimer);
    }

    // 使用 requestIdleCallback 在空闲时保存
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(
        () => {
          this.saveToStorage();
        },
        { timeout: this.saveDelay }
      );
    } else {
      // 降级方案: 使用 setTimeout
      this.saveTimer = setTimeout(() => {
        this.saveToStorage();
        this.saveTimer = null;
      }, this.saveDelay) as unknown as number;
    }
  }

  /**
   * 保存到 localStorage
   */
  private saveToStorage() {
    if (typeof window === 'undefined' || !window.localStorage) return;

    try {
      // 限制日志数量, 避免存储过大
      const logsToSave = this.logs.slice(-this.maxLogs);
      const json = JSON.stringify(logsToSave);
      
      // 检查大小, localStorage 通常限制 5-10MB
      if (json.length > 4 * 1024 * 1024) {
        // 如果超过 4MB, 只保留最新的 500 条
        const reduced = this.logs.slice(-500);
        localStorage.setItem(this.storageKey, JSON.stringify(reduced));
        this.logs = reduced;
      } else {
        localStorage.setItem(this.storageKey, json);
      }
    } catch (e) {
      // 存储失败时静默处理（可能是存储空间不足）
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        // 存储空间不足, 清理旧日志
        const reduced = this.logs.slice(-500);
        try {
          localStorage.setItem(this.storageKey, JSON.stringify(reduced));
          this.logs = reduced;
        } catch {
          // 仍然失败, 清空存储
          localStorage.removeItem(this.storageKey);
        }
      }
    }
  }

  /**
   * 添加日志
   */
  private addLog(level: LogLevel, message: string, data?: any) {
    // 确保已初始化
    if (!this.isInitialized) {
      this.init();
    }

    const logEntry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
      url: window.location.href,
      userAgent: navigator.userAgent,
    };

    // 添加到内存
    this.logs.push(logEntry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift(); // 移除最旧的日志
    }

    // 控制台输出
    const consoleMethod = console[level] || console.log;
    const prefix = `[${logEntry.timestamp}] [${level.toUpperCase()}]`;
    if (data) {
      consoleMethod(prefix, message, data);
    } else {
      consoleMethod(prefix, message);
    }

    // 批量保存到 localStorage (异步, 不阻塞)
    this.scheduleSave();

    // 错误级别自动保存到文件
    if (level === 'error' && this.enableFileLog) {
      this.saveLogToFile(logEntry).catch(() => {
        // 静默失败
      });
    }
  }

  /**
   * 保存日志到文件（通过API）
   */
  private async saveLogToFile(_logEntry: LogEntry) {
    try {
      // 可以发送到后端API保存日志
      // await api.post('/logs', _logEntry);
    } catch (error) {
      console.error('Failed to save log:', error);
    }
  }

  /**
   * Debug日志
   */
  debug(message: string, data?: any) {
    this.addLog('debug', message, data);
  }

  /**
   * Info日志
   */
  info(message: string, data?: any) {
    this.addLog('info', message, data);
  }

  /**
   * Warning日志
   */
  warn(message: string, data?: any) {
    this.addLog('warn', message, data);
  }

  /**
   * Error日志
   */
  error(message: string, data?: any) {
    this.addLog('error', message, data);
  }

  /**
   * 获取所有日志
   */
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * 导出日志为JSON
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * 下载日志文件
   */
  downloadLogs() {
    const logsJson = this.exportLogs();
    const blob = new Blob([logsJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs-${new Date().toISOString().replace(/:/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * 清空日志
   */
  clear() {
    this.logs = [];
    // 同步清除 localStorage
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.removeItem(this.storageKey);
      } catch (e) {
        console.warn('Failed to clear logs from localStorage:', e);
      }
    }
  }

  /**
   * 启用文件日志
   */
  enableFileLogging(enable: boolean = true) {
    this.enableFileLog = enable;
  }
}

// 导出单例
export const logger = new Logger();

