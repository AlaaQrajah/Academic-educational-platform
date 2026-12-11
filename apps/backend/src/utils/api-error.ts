export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly errors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode = 400,
    code = "BAD_REQUEST",
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static badRequest(message: string, errors?: Record<string, string[]>) {
    return new AppError(message, 400, "BAD_REQUEST", errors);
  }

  static unauthorized(message = "غير مصرح لك بالوصول، يرجى تسجيل الدخول") {
    return new AppError(message, 401, "UNAUTHORIZED");
  }

  static forbidden(message = "ليس لديك الصلاحية لتنفيذ هذا الإجراء") {
    return new AppError(message, 403, "FORBIDDEN");
  }

  static notFound(message = "العنصر المطلوب غير موجود") {
    return new AppError(message, 404, "NOT_FOUND");
  }

  static conflict(message = "البيانات موجودة مسبقاً") {
    return new AppError(message, 409, "CONFLICT");
  }

  static tooManyRequests(message = "تم تجاوز الحد المسموح من الطلبات، حاول لاحقاً") {
    return new AppError(message, 429, "TOO_MANY_REQUESTS");
  }
}
