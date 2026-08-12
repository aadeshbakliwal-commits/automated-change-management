// Vision and EAP are channels rather than numbered releases, so neither
// matches the /vN pattern and both have to be named. A path that carries no
// prefix at all is the latest release's GA channel, which is served from the
// root.
export function getVersionPrefix(pathname: string): string {
  if (pathname.startsWith("/vision")) {
    return "/vision";
  }

  if (pathname.startsWith("/eap")) {
    return "/eap";
  }

  const versionMatch = pathname.match(/\/(v\d+)/);

  return versionMatch ? `/${versionMatch[1]}` : "";
}

export function getAdminBasePath(pathname: string): string {
  return `${getVersionPrefix(pathname)}/admin`;
}
