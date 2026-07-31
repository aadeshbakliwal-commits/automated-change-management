export function getAdminBasePath(pathname: string): string {
  if (pathname.startsWith("/vision")) {
    return "/vision/admin";
  }

  const versionMatch = pathname.match(/\/(v\d+)/);

  return versionMatch ? `/${versionMatch[1]}/admin` : "/admin";
}
