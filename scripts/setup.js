/**
 * First-run / clone setup for Sweety.
 * - Copies env examples if missing
 * - Starts Docker Postgres and waits until healthy
 * - Installs dependencies
 * - Runs migrations + seed
 */

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

function log(msg) {
  console.log(msg);
}

function run(command, options = {}) {
  log(`\n> ${command}`);
  execSync(command, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
    shell: true,
    ...options,
  });
}

function copyIfMissing(fromRel, toRel) {
  const from = path.join(root, fromRel);
  const to = path.join(root, toRel);
  if (!fs.existsSync(to)) {
    if (!fs.existsSync(from)) {
      throw new Error(`Missing template file: ${fromRel}`);
    }
    fs.copyFileSync(from, to);
    log(`Created ${toRel}`);
  } else {
    log(`Exists ${toRel}`);
  }
}

function dockerAvailable() {
  const result = spawnSync('docker', ['info'], {
    cwd: root,
    encoding: 'utf8',
    shell: true,
  });
  return result.status === 0;
}

function sleep(ms) {
  try {
    execSync(`"${process.execPath}" -e "setTimeout(() => {}, ${ms})"`, {
      stdio: 'ignore',
      shell: true,
    });
  } catch {
    // ignore
  }
}

function waitForPostgres(maxAttempts = 36) {
  log('\nWaiting for Postgres (Docker healthcheck)...');
  for (let i = 1; i <= maxAttempts; i += 1) {
    const result = spawnSync(
      'docker',
      ['inspect', '-f', '{{.State.Health.Status}}', 'sweety-postgres'],
      { cwd: root, encoding: 'utf8', shell: true }
    );
    const status = (result.stdout || '').trim();
    if (status === 'healthy') {
      log(`Postgres healthy (attempt ${i})`);
      return true;
    }
    log(`attempt ${i}/${maxAttempts}: ${status || 'starting'}...`);
    sleep(5000);
  }
  return false;
}

async function main() {
  log('=== Sweety clone / first-run setup ===');

  copyIfMissing('server/.env.example', 'server/.env');
  copyIfMissing('client/.env.example', 'client/.env');

  if (!dockerAvailable()) {
    console.error('\nDocker is not running.');
    console.error('1. Start Docker Desktop and wait until it is ready');
    console.error('2. Re-run: npm run setup');
    process.exit(1);
  }

  try {
    run('docker compose up -d');
  } catch (err) {
    log('\nCompose up failed; trying existing sweety-postgres container...');
    const start = spawnSync('docker', ['start', 'sweety-postgres'], {
      cwd: root,
      encoding: 'utf8',
      shell: true,
    });
    if (start.status !== 0) {
      console.error('Failed to start Postgres.');
      console.error('Is Docker Desktop running?');
      console.error(err.message || err);
      process.exit(1);
    }
    log('Started existing container sweety-postgres');
  }

  if (!waitForPostgres()) {
    console.error('Postgres did not become healthy in time.');
    console.error('Check: docker compose ps');
    console.error('Or: docker inspect sweety-postgres');
    process.exit(1);
  }

  run('npm run install:all');
  run('npm run db:setup');
  run('npm run db:seed');

  log('');
  log('Setup complete.');
  log('');
  log('Start the app:');
  log('  Terminal 1:  cd server && npm start');
  log('  Terminal 2:  cd client && npm run dev');
  log('');
  log('Or from root:');
  log('  npm run dev');
  log('');
  log('App:  http://localhost:5173');
  log('API:  http://localhost:5000/api/health');
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
