const { exec } = require('child_process');
const path = require('path');

console.log('Installing dependencies...');
exec('npm install', { cwd: __dirname }, (error, stdout, stderr) => {
  if (error) {
    console.error(`Error: ${error.message}`);
    return;
  }
  if (stderr) {
    console.error(`Stderr: ${stderr}`);
  }
  console.log(stdout);
  console.log('Dependencies installed successfully!');
  console.log('Now run "npm run dev" to start the development server.');
});
