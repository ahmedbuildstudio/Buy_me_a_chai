const crypto = require('crypto');
const fs = require('fs');

// Generate secret
const secret = crypto.randomBytes(32).toString('base64');

// Check if .env.local exists
const envPath = '.env.local';
let envContent = '';

if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf-8');
}

// Check if NEXTAUTH_SECRET already exists
if (envContent.includes('NEXTAUTH_SECRET=')) {
  // Replace existing secret
  envContent = envContent.replace(
    /NEXTAUTH_SECRET=.*/,
    `NEXTAUTH_SECRET=${secret}`
  );
} else {
  // Add new secret
  envContent += `\nNEXTAUTH_SECRET=${secret}\n`;
}

fs.writeFileSync(envPath, envContent);
console.log('✅ NEXTAUTH_SECRET generated and saved to .env.local');
console.log(`🔑 Secret: ${secret}`);