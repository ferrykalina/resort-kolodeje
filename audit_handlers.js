const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const scriptPart = html.substring(html.indexOf('<script>'), html.lastIndexOf('</script>'));

const handlerRegex = /on(?:click|submit|input|change)\s*=\s*['"]([a-zA-Z0-9_]+)\s*\(/g;
const matches = [...html.matchAll(handlerRegex)].map(m => m[1]);
const uniqueHandlers = [...new Set(matches)];

console.log('Unique HTML event handler calls found:', uniqueHandlers.length);

const missing = [];
const found = [];

uniqueHandlers.forEach(h => {
  const hasFn = scriptPart.includes(`function ${h}`) || 
                scriptPart.includes(`window.${h}`) || 
                scriptPart.includes(`const ${h} =`) ||
                scriptPart.includes(`let ${h} =`);
  if (hasFn) {
    found.push(h);
  } else {
    missing.push(h);
  }
});

console.log('FOUND (' + found.length + '):', found.join(', '));
console.log('MISSING (' + missing.length + '):', missing.join(', '));
