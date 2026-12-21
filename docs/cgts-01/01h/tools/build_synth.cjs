// Transpile an app synth.ts (path argv[2]) to a browser global window.cgtsSynth (argv[3] = output js).
const ts = require('/home/elderle/amf-work/amf-cgts-01/node_modules/typescript')
const fs = require('fs')
const src = fs.readFileSync(process.argv[2], 'utf8')
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
fs.writeFileSync(process.argv[3], `window.cgtsSynth=(function(){const exports={};${js};return exports})();`)
