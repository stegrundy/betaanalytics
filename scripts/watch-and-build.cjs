#!/usr/bin/env node

/**
 * Watch and Build Script for Vite projects in sandbox environment.
 *
 * The Cloudflare Vite plugin handles most hot-reloading automatically:
 * - Frontend (src/): Full HMR via Vite - instant updates
 * - Backend (backend/): Auto-rebuild by Cloudflare plugin - fast incremental
 *
 * This script only triggers a full restart for config changes that require it:
 * - vite.config.ts, wrangler.toml, package.json, tsconfig*.json
 */

const chokidar = require('chokidar');
const { spawn } = require('child_process');
const path = require('path');

const DEBOUNCE_MS = 500;

// Restart limiting configuration
const MAX_RESTARTS = 5;
const RESTART_WINDOW_MS = 60000; // 1 minute window for counting restarts
const BASE_BACKOFF_MS = 1000; // Base delay for exponential backoff

// Only watch config files that require a full restart
// Frontend (src/) and backend (backend/) are handled by Vite + Cloudflare plugin
const CONFIG_PATHS = ['vite.config.ts', 'wrangler.toml', 'package.json', 'tsconfig.json', 'tsconfig.backend.json'];

const IGNORE_PATHS = ['**/node_modules/**', '**/dist/**', '**/.vite/**', '**/.wrangler/**', '**/*.log'];

let devProcess = null;
let restartTimer = null;
let restartCount = 0;
let restartTimestamps = []; // Track timestamps of recent crash restarts
let isShuttingDown = false; // Flag to track if we're in intentional shutdown
let intentionalRestart = false; // Flag to prevent crash-restart during intentional kill

console.log('🚀 Starting Vite dev server with Cloudflare plugin...');
console.log('   Frontend changes: HMR (instant)');
console.log('   Backend changes: Auto-rebuild by Cloudflare plugin');
console.log('   Config changes: Full restart');

startDevServer();
startWatching();

/**
 * Waits for the current devProcess to fully exit.
 * @returns {Promise<void>} Resolves when the process has exited or if no process exists.
 */
function waitForProcessExit() {
  return new Promise(resolve => {
    if (!devProcess) {
      resolve();
      return;
    }

    const proc = devProcess;
    const onExit = () => {
      proc.removeListener('close', onExit);
      proc.removeListener('exit', onExit);
      resolve();
    };

    proc.once('close', onExit);
    proc.once('exit', onExit);
  });
}

/**
 * Calculates exponential backoff delay based on recent restart count.
 * @param {number} recentRestarts - Number of restarts within the window.
 * @returns {number} Delay in milliseconds.
 */
function getBackoffDelay(recentRestarts) {
  // Exponential backoff: 1s, 2s, 4s, 8s, 16s...
  return Math.min(BASE_BACKOFF_MS * Math.pow(2, recentRestarts - 1), 30000);
}

/**
 * Counts restarts within the restart window and cleans up old timestamps.
 * @returns {number} Number of recent restarts.
 */
function countRecentRestarts() {
  const now = Date.now();
  restartTimestamps = restartTimestamps.filter(ts => now - ts < RESTART_WINDOW_MS);
  return restartTimestamps.length;
}

/**
 * Runs npm install and waits for completion.
 * @returns {Promise<void>} Resolves when npm install completes successfully.
 */
function installDependencies() {
  return new Promise((resolve, reject) => {
    console.log('📦 Installing dependencies...');
    const installProcess = spawn('npm', ['install'], {
      stdio: 'inherit',
      shell: true,
      cwd: process.cwd(),
    });

    installProcess.on('close', code => {
      if (code === 0) {
        console.log('✅ Dependencies installed successfully');
        resolve();
      } else {
        console.error(`❌ npm install failed with code ${code}`);
        reject(new Error(`npm install failed with code ${code}`));
      }
    });

    installProcess.on('error', error => {
      console.error('npm install error:', error.message);
      reject(error);
    });
  });
}

/**
 * Kills a process and its entire process tree via process group signal.
 * With detached: true, the child is a process group leader, so -pid
 * sends the signal to the entire group (npm, sh, vite, esbuild, workerd).
 * Without this, only the top-level npm process dies and children become orphans
 * that leak ~400MB each (vite ~300MB + workerd ~100MB).
 */
function killProcessTree(proc) {
  try {
    process.kill(-proc.pid, 'SIGTERM');
  } catch (e) {
    // Group kill failed (process group may not exist)
  }
  try {
    // proc.kill() sets .killed = true on the ChildProcess, which guards rely on.
    // process.kill(-pid) does NOT set it. The duplicate SIGTERM is harmless.
    proc.kill('SIGTERM');
  } catch (e) {
    // Already dead
  }
}

async function startDevServer() {
  if (devProcess && !devProcess.killed) {
    console.log('🔄 Killing existing dev server and process tree...');
    intentionalRestart = true;
    killProcessTree(devProcess);
    await waitForProcessExit();
    devProcess = null;
  }

  if (isShuttingDown) return;

  const port = process.env.PORT || 3200;
  console.log(`🚀 Starting Vite dev server on port ${port}`);

  devProcess = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: true,
    cwd: process.cwd(),
    detached: true,
  });

  intentionalRestart = false;

  devProcess.on('close', code => {
    console.log(`⚠️  Dev server exited with code ${code}`);
    devProcess = null;

    // Don't auto-restart on intentional kill or shutdown
    if (isShuttingDown || intentionalRestart || code === 0 || code === null || code === 143 || code === 130) {
      return;
    }

    // Track this crash restart
    restartTimestamps.push(Date.now());
    const recentRestarts = countRecentRestarts();

    if (recentRestarts >= MAX_RESTARTS) {
      console.error(
        `❌ Dev server crashed ${recentRestarts} times in the last ${RESTART_WINDOW_MS / 1000}s. ` +
          'Stopping auto-restart to prevent crash loop. Fix the issue and restart manually.',
      );
      return;
    }

    const backoffDelay = getBackoffDelay(recentRestarts);
    console.log(
      `🔄 Crash restart ${recentRestarts}/${MAX_RESTARTS}: Restarting dev server in ${backoffDelay / 1000}s...`,
    );
    setTimeout(startDevServer, backoffDelay);
  });

  devProcess.on('error', error => {
    console.error('Dev server error:', error.message);
    // Don't null devProcess here; let 'close' event handle it
  });
}

async function restartDevServer(needsInstall = false) {
  restartCount++;

  // Config-triggered restarts are intentional (e.g. post-fix touch).
  // Clear crash history so previous HMR failures from intermediate
  // fix states don't block the crash handler if the new server exits.
  restartTimestamps = [];

  if (needsInstall) {
    console.log(`🔄 Restart #${restartCount}: package.json changed, installing dependencies...`);
    try {
      await installDependencies();
    } catch (error) {
      console.error('Failed to install dependencies, restarting anyway:', error.message);
    }
  } else {
    console.log(`🔄 Restart #${restartCount}: Config changed, restarting dev server...`);
  }
  startDevServer();
}

function startWatching() {
  console.log('👀 Watching config files for restart:', CONFIG_PATHS.join(', '));

  const watcher = chokidar.watch(CONFIG_PATHS, {
    ignored: IGNORE_PATHS,
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 100 },
  });

  watcher.on('all', (event, filePath) => {
    const relativePath = path.relative(process.cwd(), filePath);
    console.log(`📝 Config ${event}: ${relativePath}`);

    const isPackageJson = relativePath === 'package.json' || relativePath.endsWith('/package.json');

    if (restartTimer) clearTimeout(restartTimer);
    restartTimer = setTimeout(() => restartDevServer(isPackageJson), DEBOUNCE_MS);
  });

  watcher.on('ready', () => console.log('✅ Config watcher ready'));
}

// Cleanup
async function cleanup() {
  console.log('\n🛑 Shutting down...');
  isShuttingDown = true;
  if (restartTimer) clearTimeout(restartTimer);
  if (devProcess && !devProcess.killed) {
    killProcessTree(devProcess);
    await waitForProcessExit();
  }
  process.exit(0);
}

process.on('SIGINT', () => cleanup().catch(() => process.exit(1)));
process.on('SIGTERM', () => cleanup().catch(() => process.exit(1)));
