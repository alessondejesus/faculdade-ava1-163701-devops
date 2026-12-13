import {mask} from "./mask";

type LogLevel = "INFO" | "WARN" | "ERROR";

type LogData = {
  level: LogLevel;
  action: string;
  message: string;
  error_code?: string;
  stack?: string;
};

export function log(data: LogData) {
  const entry = {
    timestamp: new Date().toISOString(),
    level: data.level,
    action: data.action,
    error_code: data.error_code,
    message: mask(data.message),
    stack: data.stack ? mask(data.stack) : undefined,
  };

  console.log(JSON.stringify(entry));
}
