import base64,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.set_content('<canvas></canvas>');pg.add_script_tag(path='gen.js');pg.add_script_tag(path='drzewo.js')
    sv=lambda n,js,q=.86:open(n+'.webp','wb').write(base64.b64decode(pg.evaluate(f"({js}).toDataURL('image/webp',{q})").split(',')[1]))
    [sv(k,f"S['{k}']()",.74 if k=='noc' else .84) for k in ['salon','noc','zloto']];sv('t0','treeSprite(false)');sv('t1','treeSprite(true)')
    meta=pg.evaluate("GIFTS.map(o=>{const z=gift(o);return{w:z.c.width,h:z.c.height,ax:z.ax,ay:z.ay}})")
    for i in range(len(meta)):sv(f'g{i}',f'gift(GIFTS[{i}]).c')
    json.dump({'gifts':meta,'lamps':pg.evaluate("geo().lamps.map(p=>[Math.round(p.x),Math.round(p.y),+p.b.d.toFixed(2)])")},open('meta.json','w'));b.close()
