import { build } from 'vite';
import { describe, expect, it } from 'vitest';

import { recordCalls } from './support/recordCalls';

const bundle = async () => {
  const result = await build({ logLevel: 'silent', build: { write: false } });
  if (!Array.isArray(result)) throw new Error('Expected one build per format');
  return result.flatMap(({ output }) => output);
};

// Surfingkeys pastes the settings file into the body of this function.
const runAsSettings = (code: string, api: unknown, settings: object) => {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval -- running the built script is the test
  const run = new Function('api', 'settings', `${code}\n`) as (
    api: unknown,
    settings: object,
  ) => void;
  run(api, settings);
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
