// Wormhole repair puzzles for 4th–5th graders.
export type Problem = { q: string; answer: number; choices: number[] };

const rand = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = <T,>(xs: T[]) => {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  return xs;
};

function withChoices(q: string, answer: number, near: number[]): Problem {
  const set = new Set<number>([answer]);
  for (const n of shuffle(near)) {
    if (set.size === 4) break;
    if (n > 0 && n !== answer) set.add(n);
  }
  let k = 1;
  while (set.size < 4) {
    set.add(answer + k * (k % 2 ? 1 : -1) + 3);
    k++;
  }
  return { q, answer, choices: shuffle([...set]) };
}

export function makeProblem(level: number): Problem {
  const maxTable = level === 0 ? 9 : 12;
  switch (rand(0, 4)) {
    case 0: {
      const a = rand(12, 69), b = rand(11, 99 - a);
      const s = a + b;
      return withChoices(`${a} + ${b} = ?`, s, [s + 1, s - 1, s + 10, s - 10, s + 2]);
    }
    case 1: {
      const a = rand(30, 99), b = rand(11, a - 5);
      const d = a - b;
      return withChoices(`${a} - ${b} = ?`, d, [d + 1, d - 1, d + 10, d - 10, a + b]);
    }
    case 2: {
      const a = rand(3, maxTable), b = rand(3, maxTable);
      const p = a * b;
      return withChoices(`${a} × ${b} = ?`, p, [(a + 1) * b, (a - 1) * b, a * (b + 1), p + 1, p - 2]);
    }
    case 3: {
      const b = rand(2, 9), c = rand(2, maxTable);
      return withChoices(`${b * c} ÷ ${b} = ?`, c, [c + 1, c - 1, c + 2, b, c * 2]);
    }
    default: {
      const a = rand(3, 9), b = rand(3, maxTable);
      return withChoices(`${a} × ? = ${a * b}`, b, [b + 1, b - 1, b + 2, a, b - 2]);
    }
  }
}
