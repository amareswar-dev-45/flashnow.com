export class ApiError extends Error {
  constructor(statusCode, message = 'Something went wrong', code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.message = message;
    this.code = code;
  }
}
