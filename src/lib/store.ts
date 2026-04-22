export interface User {
  id: string;
  name: string;
  email: string;
  role: "organizer" | "participant";
}

export interface Hackathon {
  id: string;
  title: string;
  description: string;
  deadline: string;
  organizerId: string;
  winnerId?: string;
}

export interface Submission {
  id: string;
  hackathonId: string;
  participantId: string;
  teamName: string;
  projectTitle: string;
  githubLink: string;
  createdAt: string;
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const store = {
  getUsers: (): User[] => load("hms_users", []),
  saveUsers: (u: User[]) => save("hms_users", u),

  getHackathons: (): Hackathon[] => load("hms_hackathons", []),
  saveHackathons: (h: Hackathon[]) => save("hms_hackathons", h),

  getSubmissions: (): Submission[] => load("hms_submissions", []),
  saveSubmissions: (s: Submission[]) => save("hms_submissions", s),

  getBlockchain: () => load("hms_blockchain", []),
  saveBlockchain: (b: unknown[]) => save("hms_blockchain", b),

  getCurrentUser: (): User | null => load("hms_current_user", null),
  setCurrentUser: (u: User | null) => save("hms_current_user", u),
};