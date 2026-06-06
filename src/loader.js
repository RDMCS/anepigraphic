// Polyfill for File global - must run before any modules that use undici
if (typeof global.File === 'undefined') {
    global.File = class File extends Blob {
        constructor(bits, filename, options = {}) {
            super(bits, options);
            this.name = filename;
            this.lastModified = options.lastModified || Date.now();
        }
    };
}

// Now require the actual app
require('./index.js');

