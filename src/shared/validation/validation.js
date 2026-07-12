import { z } from "zod";

export class ValidationError extends Error {
  constructor(message, issues = []) {
    super(message);
    this.name = "ValidationError";
    this.code = "VALIDATION_ERROR";
    this.issues = issues;
  }
}

export function parseWithSchema(schema, value, context = "Dữ liệu") {
  const result = schema.safeParse(value);
  if (result.success) return result.data;

  const firstIssue = result.error.issues[0];
  throw new ValidationError(firstIssue?.message || `${context} không hợp lệ.`, result.error.issues);
}

export function getValidationMessage(error, fallback = "Dữ liệu không hợp lệ.") {
  if (error instanceof z.ZodError) return error.issues[0]?.message || fallback;
  if (error instanceof ValidationError) return error.message || fallback;
  return fallback;
}
