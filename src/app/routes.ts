import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

import { pageNames } from "../core/content/pages";

export default [
  layout("routes/site-layout.tsx", [
    index("routes/home.tsx"),
    ...pageNames.map((name) => route(name, "routes/site-page.tsx", { id: `page-${name}` })),
    route("work/:slug", "routes/case-study.tsx"),
    route("lab/:slug", "routes/demo.tsx"),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
