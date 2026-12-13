import { fork } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { test as base, expect } from '@playwright/test';
export { expect };

// Separate disposable records, cookies, inbox and normal Express rate limits per journey.
export const test = base.extend<{ localApi: () => Promise<string> }>({
  localApi: [
    async ({ baseURL }, use) => {
      if (baseURL !== 'http://127.0.0.1:3102') throw Error('Use only the isolated local UI');

      const server = fork(resolve('tests/server.cjs'), { stdio: ['ignore', 'ignore', 'inherit', 'ipc'] });
      const exit = once(server, 'exit');
      try {
        await Promise.race([
          once(server, 'message'),
          exit.then(() => {
            throw Error('Test API failed to start');
          }),
        ]);
        const tokens: string[] = [];
        server.on('message', (data: { token?: string }) => {
          if (data.token) tokens.push(data.token);
        });
        await use(async () => {
          await expect.poll(() => tokens.length, { timeout: 8000 }).toBeGreaterThan(0);
          return tokens.shift()!;
        });
      } finally {
        if (server.exitCode === null) server.kill('SIGTERM');
        await exit;
      }
    },
    { auto: true },
  ],
});
