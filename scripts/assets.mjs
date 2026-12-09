import {mkdir,cp,writeFile,stat} from 'node:fs/promises';
await mkdir('public/models',{recursive:true});
await cp('node_modules/@mediapipe/tasks-vision/wasm','public/wasm',{recursive:true});
const path='public/models/pose_landmarker_lite.task';
if (!(await stat(path).catch(()=>null))?.size) {
 const r=await fetch('https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task');
 if(!r.ok) throw Error(`Model download failed: ${r.status}`);
 await writeFile(path,Buffer.from(await r.arrayBuffer()));
}
console.log('Local AI assets ready');
