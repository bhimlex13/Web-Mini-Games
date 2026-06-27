const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'js', 'games');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));

files.forEach(file => {
  if (file === 'snake.js') return; // already done

  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // We are looking for canvas games
  if (content.includes("document.createElement('canvas')") && !content.includes("setupCanvas")) {
    console.log("Updating", file);
    
    // Add import statement at the top
    if (content.includes('export function')) {
      content = content.replace(/(export function)/, "import { setupCanvas } from '../setupCanvas.js';\n\n$1");
    }

    // Now let's handle the specific replacements. We will just look for `canvas.getContext('2d')`
    // and replace it with `setupCanvas(canvas, width, height)`
    // And comment out the old canvas.width and canvas.height.
    
    // First, let's find what width and height variables are used.
    let wMatch = content.match(/canvas\.width\s*=\s*(.*?);/);
    let hMatch = content.match(/canvas\.height\s*=\s*(.*?);/);
    
    if (wMatch && hMatch) {
       let w = wMatch[1];
       let h = hMatch[1];
       
       content = content.replace(/canvas\.width\s*=\s*.*?;/g, `// width removed for setupCanvas`);
       content = content.replace(/canvas\.height\s*=\s*.*?;/g, `// height removed for setupCanvas`);
       content = content.replace(/ctx\s*=\s*canvas\.getContext\('2d'\);/g, `ctx = setupCanvas(canvas, ${w}, ${h});`);
       
       fs.writeFileSync(filePath, content);
       console.log("-> Successfully updated", file);
    } else {
       console.log("-> Could not parse width/height for", file);
    }
  }
});
