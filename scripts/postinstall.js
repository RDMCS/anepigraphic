const fs = require('fs');
const path = require('path');

function findAndPatchUndici() {
    const nodeModulesPath = path.join(__dirname, '../node_modules');
    
    // Search for undici in node_modules
    function searchForUndici(dir, depth = 0) {
        if (depth > 5) return; // Limit search depth
        
        try {
            const entries = fs.readdirSync(dir);
            for (const entry of entries) {
                const fullPath = path.join(dir, entry);
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory()) {
                    if (entry === 'undici') {
                        const webidlPath = path.join(fullPath, 'lib/web/webidl/index.js');
                        if (fs.existsSync(webidlPath)) {
                            patchFile(webidlPath);
                        }
                    } else if (!entry.startsWith('.')) {
                        searchForUndici(fullPath, depth + 1);
                    }
                }
            }
        } catch (err) {
            // Ignore errors during search
        }
    }
    
    function patchFile(filePath) {
        try {
            let content = fs.readFileSync(filePath, 'utf8');
            
            // Check if already patched
            if (content.includes('global.File')) {
                console.log(`✓ Already patched: ${filePath}`);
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
            fs.writeFileSync(filePath, content);
            console.log(`✓ Successfully patched: ${filePath}`);
        } catch (err) {
            console.warn(`⚠ Could not patch ${filePath}:`, err.message);
        }
    }
    
    searchForUndici(nodeModulesPath);
}

findAndPatchUndici();
