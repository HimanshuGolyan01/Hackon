import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { store, Hackathon, User, Submission } from "@/lib/store";
import { Block } from "@/lib/blockchain";

interface Props {
  user: User;
}

export default function OrganizerDashboard({ user }: Props) {
  const [hackathons, setHackathons] = useState<Hackathon[]>(store.getHackathons());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [selectedHackathon, setSelectedHackathon] = useState<string | null>(null);

  const myHackathons = hackathons.filter((h) => h.organizerId === user.id);
  const submissions: Submission[] = store.getSubmissions();
  const users: User[] = store.getUsers();
  const blockchain: Block[] = store.getBlockchain();

  const createHackathon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !deadline) return;
    const newH: Hackathon = {
      id: crypto.randomUUID(),
      title,
      description,
      deadline,
      organizerId: user.id,
    };
    const updated = [...hackathons, newH];
    store.saveHackathons(updated);
    setHackathons(updated);
    setTitle("");
    setDescription("");
    setDeadline("");
  };

  const selectWinner = (hackathonId: string, submissionId: string) => {
    const updated = hackathons.map((h) =>
      h.id === hackathonId ? { ...h, winnerId: submissionId } : h
    );
    store.saveHackathons(updated);
    setHackathons(updated);
  };

  const getParticipantName = (id: string) =>
    users.find((u) => u.id === id)?.name || "Unknown";

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Create Hackathon</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={createHackathon} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Hackathon name" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's it about?" />
            </div>
            <div className="space-y-2">
              <Label>Deadline</Label>
              <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <Button type="submit">Create</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Hackathons</CardTitle>
        </CardHeader>
        <CardContent>
          {myHackathons.length === 0 ? (
            <p className="text-muted-foreground text-sm">No hackathons created yet.</p>
          ) : (
            <div className="space-y-3">
              {myHackathons.map((h) => (
                <div
                  key={h.id}
                  className="rounded-md border border-border p-4 cursor-pointer hover:bg-muted transition-colors"
                  onClick={() => setSelectedHackathon(selectedHackathon === h.id ? null : h.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{h.title}</p>
                      <p className="text-sm text-muted-foreground">{h.description}</p>
                      <p className="text-xs text-muted-foreground">Deadline: {h.deadline}</p>
                    </div>
                    {h.winnerId && (
                      <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded">
                        Winner selected
                      </span>
                    )}
                  </div>

                  {selectedHackathon === h.id && (
                    <div className="mt-4 space-y-2 border-t border-border pt-3">
                      <p className="text-sm font-medium">Submissions:</p>
                      {submissions.filter((s) => s.hackathonId === h.id).length === 0 ? (
                        <p className="text-xs text-muted-foreground">No submissions yet.</p>
                      ) : (
                        submissions
                          .filter((s) => s.hackathonId === h.id)
                          .map((s) => (
                            <div
                              key={s.id}
                              className={`flex items-center justify-between rounded border border-border p-3 text-sm ${
                                h.winnerId === s.id ? "bg-accent/20" : ""
                              }`}
                            >
                              <div>
                                <p className="font-medium">{s.projectTitle}</p>
                                <p className="text-muted-foreground">
                                  {s.teamName} · {getParticipantName(s.participantId)}
                                </p>
                                <a
                                  href={s.githubLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-primary underline text-xs"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {s.githubLink}
                                </a>
                              </div>
                              {h.winnerId === s.id ? (
                                <span className="text-xs font-semibold text-accent">🏆 Winner</span>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectWinner(h.id, s.id);
                                  }}
                                >
                                  Select Winner
                                </Button>
                              )}
                            </div>
                          ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Blockchain Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          {blockchain.length === 0 ? (
            <p className="text-muted-foreground text-sm">No blocks yet. Submissions will appear here.</p>
          ) : (
            <div className="space-y-3">
              {blockchain.map((block: Block) => (
                <div key={block.index} className="rounded-md border border-border p-3 text-xs font-mono space-y-1">
                  <p><span className="text-muted-foreground">Block #</span>{block.index}</p>
                  <p><span className="text-muted-foreground">Time: </span>{new Date(block.timestamp).toLocaleString()}</p>
                  <p><span className="text-muted-foreground">Project: </span>{block.data.projectTitle}</p>
                  <p className="truncate"><span className="text-muted-foreground">Hash: </span>{block.hash}</p>
                  <p className="truncate"><span className="text-muted-foreground">Prev: </span>{block.previousHash}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}