const TOO_MANY_REQUESTS = 429;

/** What the visitor reads when a check could not start. */
export function startErrorMessage(status?: number): string {
  if (status === TOO_MANY_REQUESTS) {
    return "That's the most checks we can run from one place in an hour. Please try again a little later.";
  }
  return "We couldn't start that check. Please try again.";
}
