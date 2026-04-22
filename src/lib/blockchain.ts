export interface Block {
  index: number;
  timestamp: string;
  data: {
    projectTitle: string;
    githubLink: string;
    teamName: string;
    hackathonId: string;
    participantId: string;
  };
  previousHash: string;
  hash: string;
}

async function computeHash(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createBlock(
  chain: Block[],
  data: Block["data"]
): Promise<Block> {
  const index = chain.length;
  const timestamp = new Date().toISOString();
  const previousHash = chain.length > 0 ? chain[chain.length - 1].hash : "0";
  const hash = await computeHash(
    index + timestamp + JSON.stringify(data) + previousHash
  );
  return { index, timestamp, data, previousHash, hash };
}

export async function validateChain(chain: Block[]): Promise<boolean> {
  for (let i = 1; i < chain.length; i++) {
    const block = chain[i];
    const prev = chain[i - 1];
    if (block.previousHash !== prev.hash) return false;
    const expectedHash = await computeHash(
      block.index + block.timestamp + JSON.stringify(block.data) + block.previousHash
    );
    if (block.hash !== expectedHash) return false;
  }
  return true;
}