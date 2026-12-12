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
    message: data.message,
    stack: data.stack,
  };

  console.log(JSON.stringify(entry));
}
