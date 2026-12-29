export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly headers: Record<string, string> = {}
  ) {
    super(message);
  }
}

export class BadRequestError extends ApiError {
  constructor(message = "Invalid request") {
    super(message, 400);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = "Please log in again") {
    super(message, 401);
  }
}

export class NotFoundError extends ApiError {
  constructor(message = "Not found") {
    super(message, 404);
  }
}

export class ConflictError extends ApiError {
  constructor(message: string) {
    super(message, 409);
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = "Only the team owner can do this") {
    super(message, 403);
  }
}

export class TooManyRequestsError extends ApiError {
  constructor(retryAfter: number) {
    super("Too many requests. Please try again in a while.", 429, {
      "Retry-After": String(retryAfter),
    });
  }
}

export function toErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    const { message, status, headers } = error;
    return Response.json({ message }, { status, headers });
  }

  // Two people saved the same username, email or project link at the same moment
  if (error instanceof Error && "code" in error && error.code === 11000) {
    return Response.json({ message: "Already taken. Try again." }, { status: 409 });
  }

  console.error(error);
  return Response.json(
    { message: "Something went wrong. Please try again." },
    { status: 500 }
  );
}
