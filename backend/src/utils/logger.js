/**
 * Simple logger utility
 * Can be replaced with Winston or Pino for production
 */

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

class Logger {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000; // Keep last 1000 logs in memory
  }

  formatMessage(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      data
    };

    this.logs.push(logEntry);
    
    // Keep only last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    return logEntry;
  }

  info(message, data = null) {
    const entry = this.formatMessage('INFO', message, data);
    console.log(
      `${colors.cyan}[INFO]${colors.reset} ${entry.timestamp} - ${message}`,
      data ? data : ''
    );
  }

  warn(message, data = null) {
    const entry = this.formatMessage('WARN', message, data);
    console.warn(
      `${colors.yellow}[WARN]${colors.reset} ${entry.timestamp} - ${message}`,
      data ? data : ''
    );
  }

  error(message, data = null) {
    const entry = this.formatMessage('ERROR', message, data);
    console.error(
      `${colors.red}[ERROR]${colors.reset} ${entry.timestamp} - ${message}`,
      data ? data : ''
    );
  }

  debug(message, data = null) {
    if (process.env.NODE_ENV === 'development') {
      const entry = this.formatMessage('DEBUG', message, data);
      console.log(
        `${colors.magenta}[DEBUG]${colors.reset} ${entry.timestamp} - ${message}`,
        data ? data : ''
      );
    }
  }

  success(message, data = null) {
    const entry = this.formatMessage('SUCCESS', message, data);
    console.log(
      `${colors.green}[SUCCESS]${colors.reset} ${entry.timestamp} - ${message}`,
      data ? data : ''
    );
  }

  getLogs(level = null, limit = 100) {
    let filteredLogs = this.logs;
    
    if (level) {
      filteredLogs = this.logs.filter(log => log.level === level);
    }

    return filteredLogs.slice(-limit);
  }

  clearLogs() {
    this.logs = [];
  }

  getStats() {
    const stats = {
      total: this.logs.length,
      byLevel: {}
    };

    this.logs.forEach(log => {
      stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1;
    });

    return stats;
  }
}

module.exports = new Logger();
