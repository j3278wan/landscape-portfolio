/* Crop vector viewports to visible geometry without altering the artwork.
   Rendered alpha bounds include strokes;1.5 SVG units of transparent padding remain. No raster is edited. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'dist/assets/plants');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage();await page.setContent('<body>');const manifest=[];
  for(const file of fs.readdirSync(dir).filter(file=>file.endsWith('.svg')).sort()){
   const result=await page.evaluate(async xml=>{
    document.body.innerHTML=xml;const svg=document.querySelector('svg');
    const b=svg.getBBox(),margin=12,scale=3;
    // Overscan the geometry first so strokes outside getBBox are also measured.
    const scan=[b.x-margin,b.y-margin,b.width+margin*2,b.height+margin*2];
    svg.setAttribute('viewBox',scan.join(' '));svg.setAttribute('width',scan[2]);svg.setAttribute('height',scan[3]);
    const canvas=document.createElement('canvas');canvas.width=Math.ceil(scan[2]*scale);canvas.height=Math.ceil(scan[3]*scale);
    const image=new Image(),url=URL.createObjectURL(new Blob([svg.outerHTML],{type:'image/svg+xml'}));
    try{image.src=url;await image.decode();}finally{URL.revokeObjectURL(url);}
    const context=canvas.getContext('2d');context.drawImage(image,0,0,canvas.width,canvas.height);
    const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
    let minX=canvas.width,minY=canvas.height,maxX=-1,maxY=-1;
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)if(pixels[(y*canvas.width+x)*4+3]>1){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
    if(maxX<0)throw new Error('Empty SVG artwork');
    const sx=scan[2]/canvas.width,sy=scan[3]/canvas.height,pad=1.5;
    const box=[scan[0]+minX*sx-pad,scan[1]+minY*sy-pad,(maxX-minX+1)*sx+pad*2,(maxY-minY+1)*sy+pad*2].map(value=>Math.round(value*1000)/1000);
    svg.setAttribute('viewBox',box.join(' '));svg.setAttribute('width',box[2]);svg.setAttribute('height',box[3]);
    return {xml:svg.outerHTML,box,aspectRatio:box[2]/box[3]};
   },fs.readFileSync(path.join(dir,file),'utf8'));
   fs.writeFileSync(path.join(dir,file),result.xml+'\n');
   manifest.push({id:path.basename(file,'.svg'),viewBox:result.box,width:result.box[2],height:result.box[3],aspectRatio:Math.round(result.aspectRatio*10000)/10000,padding:1.5});
  }
  fs.writeFileSync(path.join(root,'scripts/plant-asset-bounds.json'),JSON.stringify(manifest,null,2)+'\n');
  console.log(`Cropped ${manifest.length} SVG viewports with1.5-unit stroke-aware padding.`);
 }finally{await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
