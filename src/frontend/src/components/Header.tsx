import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Loader2, LogIn, LogOut, Wrench } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

export function Header() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();
  const navigate = useNavigate();

  const handleLogin = () => login();
  const handleLogout = () => {
    clear();
    navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2" data-ocid="nav.link">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-primary">
            <Wrench className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-700 tracking-tight text-foreground">
            Hardware<span className="text-primary">Hub</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {isInitializing ? (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          ) : identity ? (
            <>
              {isAdmin && (
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="border-primary/40 text-primary hover:bg-primary/10"
                >
                  <Link to="/admin" data-ocid="nav.link">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Admin Dashboard
                  </Link>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </>
          ) : (
            <Button
              onClick={handleLogin}
              disabled={isLoggingIn}
              size="sm"
              data-ocid="nav.login_button"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isLoggingIn ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="mr-2 h-4 w-4" />
              )}
              {isLoggingIn ? "Signing in..." : "Sign In"}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
