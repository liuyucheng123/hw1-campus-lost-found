const DATE_FORMATTER = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Shanghai",
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Shanghai",
});

export function formatDate(value: Date | string): string {
  return DATE_FORMATTER.format(new Date(value));
}

export function formatDateTime(value: Date | string): string {
  return DATE_TIME_FORMATTER.format(new Date(value));
}

/** 隐私保护：详情页只展示脱敏学号，例如 2023****02 */
export function maskStudentNo(studentNo: string): string {
  if (studentNo.length <= 4) return "*".repeat(studentNo.length);
  return `${studentNo.slice(0, 4)}${"*".repeat(Math.max(0, studentNo.length - 6))}${studentNo.slice(-2)}`;
}

/** 表单日期控件需要 YYYY-MM-DD */
export function toDateInputValue(value: Date | string): string {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
