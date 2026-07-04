import * as Sentry from '@sentry/react-native';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';
type LogContext = Record<string, unknown>;

function log(level: LogLevel, message: string, context?: LogContext): void {
  if (__DEV__) {
    const pre = `[${level.toUpperCase()}]`;
    if (level === 'error') console.error(pre, message, context);
    else if (level === 'warn') console.warn(pre, message, context);
    else console.log(pre, message, context);
  } else {
    Sentry.addBreadcrumb({
      category: 'app',
      message,
      level: level === 'warn' ? 'warning' : level,
      data: context,
    });
    if (level === 'error') Sentry.captureMessage(message, 'error');
  }
}

export const logger = {
  debug: (msg: string, ctx?: LogContext) => log('debug', msg, ctx),
  info:  (msg: string, ctx?: LogContext) => log('info', msg, ctx),
  warn:  (msg: string, ctx?: LogContext) => log('warn', msg, ctx),
  error: (msg: string, ctx?: LogContext) => log('error', msg, ctx),
  captureException: (err: unknown, ctx?: LogContext) => {
    if (__DEV__) console.error('[EXCEPTION]', err, ctx);
    else Sentry.captureException(err, { extra: ctx });
  },
};
