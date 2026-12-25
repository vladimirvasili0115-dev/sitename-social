// Gift rows in the chat (zip 1244; for everybody since zip 1245). Every sender has a "run": the gifts of one run stand in the chat once per kind
// and only their counts grow, also when other people send at the same time.
//  - more than PAUSE_MS without a gift from this sender: a new run;
//  - a kind this sender has not sent yet in the unbroken stream: a new run (the old rows stay as they are, new rows start under them);
//    in the first SETTLE_MS of a run the kinds sent "at the same time" simply join it, so two gifts sent in turns make two rows, not three.
// A written message is handled where the rows are joined (mergeLines): rows above it are never touched again.
export const PAUSE_MS = 10000;
export const SETTLE_MS = 3000;
type Sender = { run: number; start: number; last: number; kinds: Set<string> };
export function makeGiftRuns() {
  const senders = new Map<string, Sender>();
  let runs = 0;
  return (from: string, kind: string, now: number) => {
    const sender = senders.get(from);
    if (!sender || now - sender.last > PAUSE_MS) {
      senders.set(from, { run: ++runs, start: now, last: now, kinds: new Set([kind]) });
      return runs;
    }
    sender.last = now;
    if (!sender.kinds.has(kind)) {
      sender.kinds.add(kind);
      if (now - sender.start > SETTLE_MS) { sender.run = ++runs; sender.start = now; }
    }
    return sender.run;
  };
}
