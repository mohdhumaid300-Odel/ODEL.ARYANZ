import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

export function AdminGuard({ children }: { children: ReactNode }) {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: isAdmin, isLoading } = useIsAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isInitializing && !isLoading) {
      if (!identity || isAdmin === false) {
        navigate({ to: "/" });
      }
    }
  }, [identity, isAdmin, isInitializing, isLoading, navigate]);

  if (isInitializing || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="font-display text-muted-foreground">
            Verifying access...
          </p>
        </div>
      </div>
    );
  }

  if (!identity || !isAdmin) return null;

  return <>{children}</>;
}
