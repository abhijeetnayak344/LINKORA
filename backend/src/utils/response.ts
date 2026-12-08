import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string | any;
  meta?: any;
}

export const sendSuccess = <T>(
  res: Response,
  data?: T,
  message: string = 'Success',
  statusCode: number = 200,
  meta?: any
): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
};

export const sendError = (
  res: Response,
  error: string | any = 'An error occurred',
  statusCode: number = 400,
  message?: string
): Response => {
  return res.status(statusCode).json({
    success: false,
    message: message || (typeof error === 'string' ? error : 'Request failed'),
    error: typeof error === 'string' ? error : error?.message || 'Error',
  });
};
