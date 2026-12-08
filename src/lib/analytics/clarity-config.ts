export function productionClarityProjectId({
  production,
  environment,
  siteUrl,
  projectId,
}: {
  production: boolean;
  environment: string;
  siteUrl: string;
  projectId?: string;
}): string {
  return production &&
    environment === "production" &&
    siteUrl === "https://askandexplore.com" &&
    projectId &&
    /^[a-z0-9]+$/.test(projectId)
    ? projectId
    : "";
}
