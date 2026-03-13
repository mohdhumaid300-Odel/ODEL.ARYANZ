import { Outlet, createRootRoute, createRoute } from "@tanstack/react-router";
import { AdminGuard } from "./components/AdminGuard";
import { AdminPage } from "./pages/AdminPage";
import { CatalogPage } from "./pages/CatalogPage";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: CatalogPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: () => (
    <AdminGuard>
      <AdminPage />
    </AdminGuard>
  ),
});

export const routeTree = rootRoute.addChildren([catalogRoute, adminRoute]);
