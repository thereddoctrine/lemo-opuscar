import { spawn } from 'node:child_process';
import { mkdir, rename, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, pageURL } from '../../../core/render/serve.mjs';
import { EXE, WATCH_GL_LOST, glLost } from '../../../core/render/browser.mjs';

// Use the repository's browser dependency, also resolving preinstalled NODE_PATH modules.
const { chromium } = createRequire(import.meta.url)('playwright-core');
const dir = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(dir, '../../..');
const out = join(dir, 'out');
const previewFrames = [0, 12, 44, 57, 71, 96, 110, 120, 129, 143];
const fps = 24;
const { server, port } = await serve(root);
let browser, encoder;
const partial = join(out, `render-${process.pid}.mp4`);
try {
  await mkdir(out, { recursive:true });
  browser = await chromium.launch({ executablePath:EXE, chromiumSandbox:true });
  const page = await browser.newPage({ viewport:{ width:720, height:1280 } });
  const pageErrors = [];
  page.on('pageerror', error => { pageErrors.push(error.message); console.error(error.message); });
  await page.addInitScript(WATCH_GL_LOST);
  page.on('response', response => {
    if (response.status() >= 400) console.error(response.status(), response.url());
  });
  const response = await page.goto(pageURL(root,port,dir));
  if (!response?.ok()) throw new Error('The print page could not load.');
  await page.waitForFunction(() => window.READY === true, null, { timeout:30_000 });
  const frames = Math.round(fps * await page.evaluate(() => window.DUR));
  if (frames !== 144) throw new Error(`Expected 144 frames, got ${frames}`);
  if (process.argv.includes('--stills')) {
    for (const f of previewFrames) {
      await page.evaluate(t => window.render(t),f/fps);
      await page.screenshot({ path:join(out,`frame-${f}.jpg`),quality:94 });
      if (pageErrors.length || await glLost(page)) throw new Error('The print page failed.');
    }
  } else {
    encoder = spawn('ffmpeg',['-nostdin','-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),
      '-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','19','-preset','medium','-threads','4',
      '-pix_fmt','yuv420p','-movflags','+faststart',partial],{ stdio:['pipe','ignore','inherit'] });
    const finished = once(encoder,'close').then(([code]) => code);
    finished.catch(() => {});
    encoder.stdin.on('error', error => {
      if (error.code !== 'EPIPE') console.error(error.message);
    });
    for (let f = 0; f < frames; f++) {
      if (encoder.exitCode !== null || encoder.stdin.destroyed) throw new Error('FFmpeg closed before all frames were written.');
      await page.evaluate(t => window.render(t),f/fps);
      const jpg = await page.screenshot({ type:'jpeg',quality:96 });
      if (!encoder.stdin.write(jpg)) await Promise.race([once(encoder.stdin,'drain'),finished]);
      if (pageErrors.length || await glLost(page)) throw new Error('The print page failed.');
      if ((f+1)%48 === 0) console.log(`Frames: ${f+1}/${frames}`);
    }
    encoder.stdin.end();
    if (await finished !== 0) throw new Error('FFmpeg failed.');
    await rename(partial,join(out,'tamga-action-test-001.mp4'));
  }
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill();
  await browser?.close();
  server.close();
  await rm(partial,{force:true});
}
