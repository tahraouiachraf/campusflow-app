/** Resolve CampusFlow’s commercial version without mistaking Expo Go’s host version for the project version. */
export function resolveApplicationVersion(
  isExpoGo: boolean,
  nativeApplicationVersion: string | null,
  configuredProjectVersion: string | null | undefined,
): string | null {
  if (isExpoGo) return configuredProjectVersion || null;
  return nativeApplicationVersion || configuredProjectVersion || null;
}
