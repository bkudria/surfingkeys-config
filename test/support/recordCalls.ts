type Call = [member: string, ...args: unknown[]];

const describeFunctions = (value: unknown): unknown =>
  typeof value === 'function' ? '[function]' : value;

// Stands in for the Surfingkeys api: any member can be called, and each call
// is recorded with the member's path.
export const recordCalls = () => {
  const calls: Call[] = [];
  const member = (path: string): unknown =>
    new Proxy(() => undefined, {
      get: (_target, name) => member(`${path}.${String(name)}`),
      apply: (_target, _self, args: unknown[]) => {
        calls.push([path, ...args.map(describeFunctions)]);
      },
    });

  return { api: member('api'), calls };
};
