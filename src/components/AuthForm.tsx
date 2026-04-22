import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { store, User } from "@/lib/store";

interface Props {
  onAuth: (user: User) => void;
}

export default function AuthForm({ onAuth }: Props) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"organizer" | "participant">("participant");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const users = store.getUsers();

    if (isLogin) {
      const user = users.find((u) => u.email === email);
      if (!user) {
        setError("User not found. Please register first.");
        return;
      }
      store.setCurrentUser(user);
      onAuth(user);
    } else {
      if (!name || !email) {
        setError("All fields are required.");
        return;
      }
      if (users.find((u) => u.email === email)) {
        setError("Email already registered.");
        return;
      }
      const newUser: User = {
        id: crypto.randomUUID(),
        name,
        email,
        role,
      };
      store.saveUsers([...users, newUser]);
      store.setCurrentUser(newUser);
      onAuth(newUser);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            {isLogin ? "Login" : "Register"}
          </CardTitle>
          <p className="text-center text-sm text-muted-foreground">
            Blockchain Hackathon Manager
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            {!isLogin && (
              <div className="space-y-2">
                <Label>Role</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      checked={role === "participant"}
                      onChange={() => setRole("participant")}
                    />
                    Participant
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      checked={role === "organizer"}
                      onChange={() => setRole("organizer")}
                    />
                    Organizer
                  </label>
                </div>
              </div>
            )}
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <Button type="submit" className="w-full">
              {isLogin ? "Login" : "Register"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {isLogin ? "No account? " : "Already have an account? "}
              <button
                type="button"
                className="text-primary underline"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                }}
              >
                {isLogin ? "Register" : "Login"}
              </button>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}