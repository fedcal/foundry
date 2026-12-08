import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

// Starlight builds the header logo link as "/foundry/en", which the Pages host answers with a 301
// to "/foundry/en/". Link to the final URL so the first click costs no redirect.
export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  if (!route.siteTitleHref.endsWith('/')) route.siteTitleHref += '/';
});
