/** Local application routes only; never accept protocol-relative or external destinations. */
export function safeReturnUrl(value: string | null): string | null {
  return (value && /^\/(production|quality|assets|intelligence|reports)(?:[/?]|$)/.test(value)) ||
    (value && /^\/iam\/(team|users|mills|profile)(?:[/?]|$)/.test(value)) ||
    (value && /^\/commercial\/subscription(?:[/?]|$)/.test(value))
    ? value
    : null;
}
