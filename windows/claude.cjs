const fs=require('fs'),path=require('path')
const file=path.join(process.env.APPDATA,'Claude','claude_desktop_config.json')
const cfg=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
cfg.mcpServers??={}
const target=path.join(__dirname,'server.mjs')
if(process.argv.includes('--remove')){
 if(cfg.mcpServers.CutBloom?.args?.[0]!==target)process.exit(0)
 const prev=path.join(process.env.LOCALAPPDATA,'CutBloomStudio','previous.json')
 if(fs.existsSync(prev))cfg.mcpServers.CutBloom=JSON.parse(fs.readFileSync(prev))
 else delete cfg.mcpServers.CutBloom
}else{
 if(cfg.mcpServers.CutBloom?.args?.[0]===target)process.exit(0)
 fs.copyFileSync(file,file+'.before-studio-'+Date.now(),fs.constants.COPYFILE_EXCL)
 if(cfg.mcpServers.CutBloom)fs.writeFileSync(path.join(process.env.LOCALAPPDATA,'CutBloomStudio','previous.json'),JSON.stringify(cfg.mcpServers.CutBloom))
 cfg.mcpServers.CutBloom={command:process.execPath,args:[target,'--stdio']}
}
fs.writeFileSync(file+'.studio.tmp',JSON.stringify(cfg,null,2))
fs.renameSync(file+'.studio.tmp',file)
