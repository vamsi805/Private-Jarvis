export interface BenchmarkResult {
  name: string;
  duration: number;
  iterations: number;
  average: number;
  min: number;
  max: number;
}

export class Benchmarks {
  private results: Map<string, number[]> = new Map();
  private marks: Map<string, number> = new Map();

  start(name: string): void {
    this.marks.set(`${name}_start`, Date.now());
  }

  end(name: string): void {
    const startTime = this.marks.get(`${name}_start`);
    if (startTime !== undefined) {
      const duration = Date.now() - startTime;
      const durations = this.results.get(name) || [];
      durations.push(duration);
      this.results.set(name, durations);
      this.marks.delete(`${name}_start`);
    }
  }

  run(
    name: string,
    fn: () => void | Promise<void>,
    iterations = 10
  ): Promise<BenchmarkResult> {
    return new Promise((resolve) => {
      const durations: number[] = [];

      const runIteration = async (i: number) => {
        const start = Date.now();

        if (fn.constructor.name === 'AsyncFunction') {
          await (fn as any)();
        } else {
          (fn as any)();
        }

        const duration = Date.now() - start;
        durations.push(duration);

        if (i < iterations - 1) {
          setTimeout(() => runIteration(i + 1), 10);
        } else {
          resolve({
            name,
            duration: durations.reduce((a, b) => a + b, 0),
            iterations,
            average: durations.reduce((a, b) => a + b, 0) / iterations,
            min: Math.min(...durations),
            max: Math.max(...durations),
          });
        }
      };

      runIteration(0);
    });
  }

  getResults(): BenchmarkResult[] {
    const results: BenchmarkResult[] = [];

    this.results.forEach((durations, name) => {
      results.push({
        name,
        duration: durations.reduce((a, b) => a + b, 0),
        iterations: durations.length,
        average: durations.reduce((a, b) => a + b, 0) / durations.length,
        min: Math.min(...durations),
        max: Math.max(...durations),
      });
    });

    return results;
  }

  clear(): void {
    this.results.clear();
    this.marks.clear();
  }
}

export const benchmark = new Benchmarks();

export const BENCHMARK_GATES = {
  coldStartMs: 3000,
  micToTranscriptMs: 1500,
  firstTokenMs: 1000,
  ttsStartMs: 500,
  localModelWarmupMs: 5000,
  toolCompletionMs: 2000,
} as const;

export function checkBenchmarkGate(
  name: keyof typeof BENCHMARK_GATES,
  actualMs: number
): boolean {
  const gate = BENCHMARK_GATES[name];
  const passed = actualMs <= gate;

  console.log(
    `[Benchmark] ${name}: ${actualMs}ms (gate: ${gate}ms) - ${passed ? 'PASSED' : 'FAILED'}`
  );

  return passed;
}
