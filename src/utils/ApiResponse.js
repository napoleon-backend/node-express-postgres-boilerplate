/**
 * Standardized API Response Class
 *
 * Usage:
 *   new ApiResponse(201, { user }, 'User created').send(res);
 */
export class ApiResponse {
  /**
   * @param {number} statusCode - HTTP status code (2xx).
   * @param {*}      [data=null] - Payload to include under the `data` key.
   * @param {string} [message='Success'] - Human-readable success message.
   */
  constructor(statusCode, data = null, message = "Success") {
    this.success = true;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }

  /**
   * Terminates the Express response lifecycle.
   * @param {import('express').Response} res
   * @returns {void}
   */
  send(res) {
    res.status(this.statusCode).json({
      success: this.success,
      statusCode: this.statusCode,
      message: this.message,
      data: this.data,
    });
  }
}
