const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatches = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];

console.log('Inline script blocks found:', scriptMatches.length);

scriptMatches.forEach((m, idx) => {
  const attrs = m[1];
  const code = m[2];
  if (attrs.includes('application/ld+json')) {
    try {
      JSON.parse(code);
      console.log(`Script block #${idx + 1} (JSON-LD): VALID JSON (${code.length} chars)`);
    } catch (err) {
      console.error(`Script block #${idx + 1} (JSON-LD): INVALID JSON!`, err.message);
    }
  } else if (!attrs.includes('src=')) {
    try {
      new Function(code);
      console.log(`Script block #${idx + 1} (JS): SYNTAX OK (${code.length} chars)`);
    } catch (err) {
      console.error(`Script block #${idx + 1} (JS): SYNTAX ERROR!`, err.message);
    }
  }
});
