import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';

// Reuse the production stylesheet from npm run build:pages. No server, CDN or file fetches.
const dir='dist/client/_next/static/css/';
const css=readdirSync(dir).filter(name=>name.endsWith('.css')).map(name=>readFileSync(dir+name,'utf8')).join('\n');
const artwork='data:image/jpeg;base64,'+readFileSync('public/artwork/botanical-pair.jpg').toString('base64');
const output=await build({
  stdin:{
    contents:'import {createRoot} from "react-dom/client";import Home from "./components/home-viewer"; createRoot(document.getElementById("model")).render(<Home/>);',
    resolveDir:process.cwd(),loader:'tsx',
  },
  jsx:'automatic',bundle:true,format:'iife',platform:'browser',minify:true,write:false,
  define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{
    name:'offline',
    setup(builder){
      builder.onLoad({filter:/site-path\.ts$/},()=>({
        contents:`export function sitePath(path){return path==="/"?location.href.split("?")[0]:${JSON.stringify(artwork)}}`,
      }));
    },
  }],
});
const js=output.outputFiles[0].text.replaceAll('</script','<\\/script');
mkdirSync('outputs',{recursive:true});
writeFileSync('outputs/Intre-Lacuri-V3.html',`<!doctype html><html lang="ro"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Între Lacuri · A32</title><style>${css}</style></head><body><div id="model"></div><script>${js}</script></body></html>`);
