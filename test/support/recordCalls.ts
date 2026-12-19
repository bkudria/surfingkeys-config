type Call = [member: string, ...args: unknown[]];

const describeFunctions = (value: unknown): unknown =>
  typeof value === 'function' ? '[function]' : value;

// Stands in for the Surfingkeys api: any member can be called, and each call
// is recorded with the member's path.
export const recordCalls = () => {
  const received: Call[] = [];
  const calls: Call[] = [];
  const member = (path: string): unknown =>
    new Proxy(() => undefined, {
      get: (_target, name) => member(`${path}.${String(name)}`),
      apply: (_target, _self, args: unknown[]) => {
        received.push([path, ...args]);
        calls.push([path, ...args.map(describeFunctions)]);
      },
    });

  const press = (keys: string) => {
    const mapping = received.find(([name, mapped]) => name === 'api.mapkey' && mapped === keys);
    const action = mapping?.[3];
    if (typeof action !== 'function') throw new Error(`Nothing is mapped to ${keys}`);
    (action as () => void)();
  };

  return { api: member('api'), calls, press };
};
