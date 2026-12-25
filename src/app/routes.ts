import { index, route, type RouteConfig } from "@react-router/dev/routes";

/** `ne?` makes every page exist twice: `/work/x` in English and `/ne/work/x` in Nepali. */
export default [
  route("ne?", "routes/locale-layout.tsx", [
    index("routes/home.tsx"),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
