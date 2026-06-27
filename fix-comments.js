const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'js', 'games');

fs.readdirSync(dir).forEach(file => {
  if (!file.endsWith('.js')) return;
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // We are looking for lines like:
  // canvas = document.createElement('canvas'); // width removed for setupCanvas // height removed for setupCanvas cw.appendChild(canvas);
  // and we want to change it to:
  // canvas = document.createElement('canvas');
  // cw.appendChild(canvas);
  
  let changed = false;
  
  const newContent = content.split('\n').map(line => {
    if (line.includes('// width removed for setupCanvas')) {
      // If it has // width removed AND something else at the end
      // Let's just find "cw.appendChild" or "wrap.appendChild" that was commented out
      if (line.match(/\/\/\s*height removed for setupCanvas\s*(.+)/)) {
        let remainder = line.match(/\/\/\s*height removed for setupCanvas\s*(.+)/)[1];
        changed = true;
        return line.replace(/\/\/ width removed for setupCanvas.*/, '') + remainder;
      }
    }
    return line;
  }).join('\n');

  if (changed) {
    fs.writeFileSync(filePath, newContent);
    console.log("Fixed commented out code in", file);
  }
});
