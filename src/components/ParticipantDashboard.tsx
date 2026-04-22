import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { store, Hackathon, User, Submission } from "@/lib/store";
import { createBlock, validateChain, Block } from "@/lib/blockchain";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface Props {
  user: User;
}

export default function ParticipantDashboard({ user }: Props) {
  const [hackathons] = useState<Hackathon[]>(store.getHackathons());
  const [submissions, setSubmissions] = useState<Submission[]>(store.getSubmissions());
  const [selectedHackathon, setSelectedHackathon] = useState("");
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [chainBroken, setChainBroken] = useState(false);

  const blockchain: Block[] = store.getBlockchain();
  const mySubmissions = submissions.filter((s) => s.participantId === user.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHackathon || !teamName || !projectTitle || !githubLink) return;
    setSubmitting(true);

    const chain = store.getBlockchain();
    const isValid = await validateChain(chain);
    if (!isValid) {
      setChainBroken(true);
      setSubmitting(false);
      return;
    }
    setChainBroken(false);

    const submission: Submission = {
      id: crypto.randomUUID(),
      hackathonId: selectedHackathon,
      participantId: user.id,
      teamName,
      projectTitle,
      githubLink,
      createdAt: new Date().toISOString(),
    };

    const block = await createBlock(chain, {
      projectTitle,
      githubLink,
      teamName,
      hackathonId: selectedHackathon,
      participantId: user.id,
    });

    const updatedSubmissions = [...submissions, submission];
    const updatedChain = [...chain, block];

    store.saveSubmissions(updatedSubmissions);
    store.saveBlockchain(updatedChain);
    setSubmissions(updatedSubmissions);

    setTeamName("");
    setProjectTitle("");
    setGithubLink("");
    setSelectedHackathon("");
    setSubmitting(false);
  };

  const getHackathonTitle = (id: string) =>
    hackathons.find((h) => h.id === id)?.title || "Unknown";

  return (
    <div className="space-y-8">
      {chainBroken && (
        <Alert variant="destructive">
          <AlertTitle>Blockchain Integrity Compromised</AlertTitle>
          <AlertDescription>
            The submission chain has been tampered with. Your submission was blocked. Please contact an organizer.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Submit a Project</CardTitle>
        </CardHeader>
        <CardContent>
          {hackathons.length === 0 ? (
            <p className="text-muted-foreground text-sm">No hackathons available yet.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Hackathon</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={selectedHackathon}
                  onChange={(e) => setSelectedHackathon(e.target.value)}
                >
                  <option value="">Select a hackathon...</option>
                  {hackathons.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.title} (due {h.deadline})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Team Name</Label>
                <Input value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Your team" />
              </div>
              <div className="space-y-2">
                <Label>Project Title</Label>
                <Input value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="Project name" />
              </div>
              <div className="space-y-2">
                <Label>GitHub Link</Label>
                <Input value={githubLink} onChange={(e) => setGithubLink(e.target.value)} placeholder="https://github.com/..." />
              </div>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Project"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          {mySubmissions.length === 0 ? (
            <p className="text-muted-foreground text-sm">No submissions yet.</p>
          ) : (
            <div className="space-y-3">
              {mySubmissions.map((s) => (
                <div key={s.id} className="rounded-md border border-border p-3 text-sm">
                  <p className="font-medium">{s.projectTitle}</p>
                  <p className="text-muted-foreground">{s.teamName} · {getHackathonTitle(s.hackathonId)}</p>
                  <a href={s.githubLink} target="_blank" rel="noopener noreferrer" className="text-primary underline text-xs">
                    {s.githubLink}
                  </a>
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
            <p className="text-muted-foreground text-sm">No blocks yet.</p>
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