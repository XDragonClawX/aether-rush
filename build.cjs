const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8');
let js=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,loader:{'.bin':'binary'},minify:true,write:false}).outputFiles[0].text.replace('PUFFDATA','data:image/png;base64,'+fs.readFileSync('puffs.png').toString('base64')).replace('SKYDATA','data:image/jpeg;base64,'+fs.readFileSync('cosmos.jpg').toString('base64'));
fs.writeFileSync('index.html',read('game.html').replace('GAMECODE',()=>js)+'<!--'+read('THREE-LICENSE.txt')+'-->')

