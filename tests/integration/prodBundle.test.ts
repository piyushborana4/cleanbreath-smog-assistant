// @vitest-environment node
import { execSync, spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

describe('Production bundle server boot (node dist-server/server.js)', () => {
  let child: ChildProcess | null = null;
  let baseUrl = '';

  beforeAll(async () => {
    const rootDir = path.resolve(import.meta.dirname, '..', '..');
    const serverEntry = path.join(rootDir, 'dist-server', 'server.js');
    const htmlEntry = path.join(rootDir, 'dist', 'index.html');

    if (!fs.existsSync(serverEntry) || !fs.existsSync(htmlEntry)) {
      execSync('npm run build', { cwd: rootDir, stdio: 'pipe' });
    }

    const port = await getFreePort();
    baseUrl = `http://127.0.0.1:${port}`;

    await new Promise<void>((resolve, reject) => {
      const proc = spawn('node', [serverEntry], {
        cwd: rootDir,
        env: {
          ...process.env,
          NODE_ENV: 'production',
          PORT: String(port),
          ALLOW_EMBEDDING: 'false',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      child = proc;

      let output = '';
      const onData = (chunk: Buffer) => {
        output += chunk.toString('utf8');
        if (output.includes('server_started')) {
          cleanup();
          resolve();
        }
      };
      const onExit = (code: number | null) => {
        cleanup();
        reject(new Error(`Production server exited prematurely (${String(code)}): ${output}`));
      };
      const onError = (err: Error) => {
        cleanup();
        reject(err);
      };
      const cleanup = () => {
        proc.stdout?.off('data', onData);
        proc.stderr?.off('data', onData);
        proc.off('exit', onExit);
        proc.off('error', onError);
      };

      proc.stdout?.on('data', onData);
      proc.stderr?.on('data', onData);
      proc.once('exit', onExit);
      proc.once('error', onError);
    });
  }, 60_000);

  afterAll(async () => {
    if (!child) return;
    await new Promise<void>((resolve) => {
      const proc = child!;
      if (proc.killed || proc.exitCode !== null) {
        resolve();
        return;
      }
      proc.once('exit', () => {
        resolve();
      });
      proc.kill('SIGTERM');
    });
  });

  it('serves index.html on GET /, returns 200 on /api/health, and enforces strict prod CSP without unsafe-inline scripts', async () => {
    const htmlRes = await fetch(`${baseUrl}/`);
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get('content-type')).toContain('text/html');
    const html = await htmlRes.text();
    expect(html.toLowerCase()).toContain('<!doctype html>');
    expect(html).toContain('CleanBreath');

    const healthRes = await fetch(`${baseUrl}/api/health`);
    expect(healthRes.status).toBe(200);
    expect(await healthRes.json()).toMatchObject({ status: 'ok', service: 'cleanbreath' });

    expect(healthRes.headers.get('x-content-type-options')).toBe('nosniff');
    expect(healthRes.headers.get('x-frame-options')).toBe('DENY');
    expect(healthRes.headers.get('cross-origin-resource-policy')).toBe('same-origin');

    const csp = healthRes.headers.get('content-security-policy') ?? '';
    expect(csp).toContain("default-src 'self'");
    const scriptDirective = csp
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('script-src'));
    expect(scriptDirective).toBeTruthy();
    expect(scriptDirective).toContain("'self'");
    expect(scriptDirective).not.toContain("'unsafe-inline'");
  });
});
