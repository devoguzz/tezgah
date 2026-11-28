import { z } from 'zod';

export const FieldViolationSchema = z.object({
  field: z.string().min(1),
  message: z.string().min(1),
  code: z.string().min(1).optional(),
});

export type FieldViolation = z.infer<typeof FieldViolationSchema>;

/**
 * RFC 9457 Problem Details for HTTP APIs.
 */
export const ProblemDetailsSchema = z.object({
  type: z.string().min(1),
  title: z.string().min(1),
  status: z.number().int().min(400).max(599),
  detail: z.string().min(1),
  instance: z.string().min(1),
  errors: z.array(FieldViolationSchema).optional(),
});

export type ProblemDetails = z.infer<typeof ProblemDetailsSchema>;

export function createProblemDetails(params: {
  type?: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  errors?: FieldViolation[];
}): ProblemDetails {
  return ProblemDetailsSchema.parse({
    type: params.type ?? `https://tezgah.app/problems/http-${params.status}`,
    title: params.title,
    status: params.status,
    detail: params.detail,
    instance: params.instance,
    ...(params.errors && params.errors.length > 0 ? { errors: params.errors } : {}),
  });
}

export function zodIssuesToProblemDetails(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string; code?: string }>,
  instance: string,
): ProblemDetails {
  const errors: FieldViolation[] = issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.map(String).join('.') : 'root',
    message: issue.message,
    code: issue.code,
  }));

  return createProblemDetails({
    type: 'https://tezgah.app/problems/validation-error',
    title: 'Validation Failed',
    status: 422,
    detail: 'One or more request fields failed schema validation.',
    instance,
    errors,
  });
}
