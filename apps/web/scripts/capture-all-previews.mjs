import { execFile } from 'child_process';
import path from 'path';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outputDir = 'C:\\Users\\Administrator\\.gemini\\antigravity-ide\\brain\\1ffa4306-4eb5-4df6-910a-3c89d28d2550';

const targets = [
  {
    name: 'login_full_preview.png',
    url: 'http://localhost:3000/login',
    width: 1280,
    height: 1200,
    time: 3000
  },
  {
    name: 'doctor_preview.png',
    url: 'http://localhost:3000/dashboard/doctor?demoRole=doctor',
    width: 1400,
    height: 950,
    time: 5000
  },
  {
    name: 'nurse_preview.png',
    url: 'http://localhost:3000/dashboard/nurse?demoRole=nurse',
    width: 1400,
    height: 950,
    time: 5000
  },
  {
    name: 'patient_preview.png',
    url: 'http://localhost:3000/dashboard/patient?demoRole=patient',
    width: 1400,
    height: 950,
    time: 5000
  }
];

async function capture(t) {
  const dest = path.join(outputDir, t.name);
  console.log(`Capturing ${t.name} from ${t.url}...`);
  return new Promise((resolve) => {
    const args = [
      '--headless',
      '--disable-gpu',
      `--virtual-time-budget=${t.time}`,
      `--window-size=${t.width},${t.height}`,
      `--screenshot=${dest}`,
      t.url
    ];
    execFile(edgePath, args, { timeout: 25000 }, (err) => {
      if (err) console.error(`Error on ${t.name}:`, err.message);
      else console.log(`Saved: ${dest}`);
      resolve();
    });
  });
}

async function run() {
  for (const t of targets) {
    await capture(t);
  }
  console.log('All captures finished!');
}

run();
