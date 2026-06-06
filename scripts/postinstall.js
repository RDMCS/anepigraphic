const fs = require('fs');
const path = require('path');

const undiciPath = path.join(__dirname, '../node_modules/cheerio/node_modules/undici/lib/web/webidl/index.js');

try {
    let content = fs.readFileSync(undiciPath, 'utf8');
    
    // Check if already patched
    if (content.includes('global.File')) {
        console.log('✓ undici already patched');
        return;
    }
    
    // Add File polyfill at the very top
    const polyfill = `if (typeof global.File === 'undefined') {
    global.File = class File extends Blob {
        constructor(bits, filename, options = {}) {
            super(bits, options);
            this.name = filename;
            this.lastModified = options.lastModified || Date.now();
        }
    };
}

`;
    
    content = polyfill + content;
    fs.writeFileSync(undiciPath, content);
    console.log('✓ Successfully patched undici for File global');
} catch (err) {
    console.warn('⚠ Could not patch undici:', err.message);
    // Don't fail the build if patching fails
}
