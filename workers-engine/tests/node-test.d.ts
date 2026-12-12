declare module 'node:test' {
  export function test(name: string, fn: () => void | Promise<void>): void;
}

declare module 'node:assert/strict' {
  const assert: {
    equal<T>(actual: unknown, expected: T, message?: string): asserts actual is T;
    notEqual(actual: unknown, expected: unknown, message?: string): void;
    deepEqual(actual: unknown, expected: unknown, message?: string): void;
    ok(value: unknown, message?: string): asserts value;
    match(value: string, regexp: RegExp, message?: string): void;
    rejects(fn: Promise<unknown> | (() => Promise<unknown>), error?: RegExp | ((err: any) => boolean), message?: string): Promise<void>;
    throws(fn: () => unknown, error?: RegExp | ((err: any) => boolean), message?: string): void;
  };
  export default assert;
}
