export type FeedbackVariant = 'error' | 'offline' | 'unauthorized';

/** Offline is shown only with an explicit connectivity probe; status 0 alone is inconclusive. */
export function resolveFeedbackVariant(input: {
  variant?: FeedbackVariant;
  status?: number;
  confirmedOffline?: boolean;
  unauthorizedMessage?: boolean;
}): FeedbackVariant {
  if (input.variant) return input.variant;
  if (input.status === 403 || input.unauthorizedMessage) return 'unauthorized';
  if (input.confirmedOffline) return 'offline';
  return 'error';
}
