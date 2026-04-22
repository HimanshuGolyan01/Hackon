import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { store, User } from "@/lib/store";
import AuthForm from "@/components/AuthForm";
import OrganizerDashboard from "@/components/OrganizerDashboard";
import ParticipantDashboard from "@/components/ParticipantDashboard";

export default function Index() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = store.getCurrentUser();
    if (saved) setUser(saved);
  }, []);

  const logout = () => {
    store.setCurrentUser(null);
    setUser(null);
  };

  if (!user) return <AuthForm onAuth={setUser} />;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold text-foreground">⛓ Hackathon Manager</h1>
            <p className="text-xs text-muted-foreground">
              {user.name} · {user.role}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            Logout
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        {user.role === "organizer" ? (
          <OrganizerDashboard user={user} />
        ) : (
          <ParticipantDashboard user={user} />
        )}
      </main>
    </div>
  );
}
