export function completionParts(prompt: string) {
  const clean = prompt.replace(/^Completá:\s*/i, '');
  const match = /_+/.exec(clean);
  if (!match) return null;
  return { before: clean.slice(0, match.index), after: clean.slice(match.index + match[0].length), length: match[0].length };
}

export function completedResponse(mode: string, prompt: string, missing: string) {
  const parts = completionParts(prompt);
  if (!parts || mode !== 'word') return missing;
  const before = parts.before.match(/[\p{L}\p{N}]*$/u)?.[0] ?? '';
  const after = parts.after.match(/^[\p{L}\p{N}]*/u)?.[0] ?? '';
  return before + missing + after;
}
