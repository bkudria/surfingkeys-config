import { build } from 'vite';
import { describe, expect, it } from 'vitest';

type Call = [member: string, ...args: unknown[]];

const describeFunctions = (value: unknown): unknown =>
  typeof value === 'function' ? '[function]' : value;

const recordCalls = () => {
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

const bundle = async () => {
  const result = await build({ logLevel: 'silent', build: { write: false } });
  if (!Array.isArray(result)) throw new Error('Expected one build per format');
  return result.flatMap(({ output }) => output);
};

// Surfingkeys pastes the settings file into the body of this function.
const runAsSettings = (code: string, api: unknown, settings: object) => {
  new Function('api', 'settings', `${code}\n`)(api, settings);
};

describe('the built settings file', () => {
  it('is a single script', async () => {
    const files = await bundle();

    expect(files.map((file) => file.fileName)).toEqual(['surfingkeys.js']);
  });

  it('configures Surfingkeys when run as its settings', async () => {
    const [file] = await bundle();
    if (file?.type !== 'chunk') throw new Error('Expected a script');
    const { api, calls } = recordCalls();
    const settings = {};

    runAsSettings(file.code, api, settings);

    expect({ settings, calls }).toMatchSnapshot();
  });
});
