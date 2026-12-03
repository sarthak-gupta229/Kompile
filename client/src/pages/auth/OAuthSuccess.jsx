import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { UserContext } from "../../context/UserContext";

export default function OAuthSuccess() {
  const { user, isAuthLoading } = useContext(UserContext);

  if (!isAuthLoading) {
    return <Navigate to={user?.email ? "/workspace" : "/login?error=oauth_failed"} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black gap-4">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-orange-500" />
      <p role="status" className="text-zinc-400 text-sm">Signing you in...</p>
    </div>
  );
}
