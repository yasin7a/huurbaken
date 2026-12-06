import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // skip api, admin, next internals and files
  matcher: "/((?!api|admin|_next|_vercel|.*\\..*).*)",
};
