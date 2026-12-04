const seenUnlocksKey = "skate.unlocksSeen";
const dialogueIndices = new Map();

export function unlockKey(kind, id) {
  return `${kind}:${id}`;
}

export function readSeenUnlocks() {
  try {
    const saved = JSON.parse(localStorage.getItem(seenUnlocksKey) ?? "[]");
    return new Set(Array.isArray(saved) ? saved.filter(id => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

export function writeSeenUnlocks(seen) {
  try {
    localStorage.setItem(seenUnlocksKey, JSON.stringify([...seen]));
  } catch {
    // The in-memory game state still works when storage is unavailable.
  }
}

export function readDialogueIndex(npc) {
  if (!dialogueIndices.has(npc)) {
    let index = 0;
    try {
      index = Number(localStorage.getItem(`skate.npcLines.${npc}`)) || 0;
    } catch {
      // Start from the first line in a session without storage.
    }
    dialogueIndices.set(npc, index);
  }
  return dialogueIndices.get(npc);
}

export function writeDialogueIndex(npc, index) {
  dialogueIndices.set(npc, index);
  try {
    localStorage.setItem(`skate.npcLines.${npc}`, String(index));
  } catch {
    // The index is already available in memory.
  }
}
