import {FilesetResolver,PoseLandmarker} from '@mediapipe/tasks-vision';
const ctx=self as unknown as {onmessage:(e:MessageEvent)=>void;postMessage:(v:unknown)=>void};
let model:PoseLandmarker|undefined;
ctx.onmessage=async ({data:d})=>{
 if(d.type==='init') {try {const files=await FilesetResolver.forVisionTasks(d.wasm); const make=(delegate:'GPU'|'CPU')=>PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:d.model,delegate},runningMode:'VIDEO',numPoses:d.count,minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4,minTrackingConfidence:.4});let delegate:'GPU'|'CPU'=d.gpu?'GPU':'CPU';try{model=await make(delegate);}catch(e){if(delegate==='CPU')throw e;delegate='CPU';model=await make(delegate);}ctx.postMessage({type:'ready',delegate});}catch(e){ctx.postMessage({type:'error',message:String(e)});}return;}
 if(d.type==='frame'){const frame:ImageBitmap=d.frame;try{if(!model)throw Error('Model not initialized');const start=performance.now();const poses=model.detectForVideo(frame,d.time).landmarks;ctx.postMessage({type:'result',poses,time:d.time,inference:performance.now()-start});}catch(e){ctx.postMessage({type:'error',message:String(e)});}finally{frame.close();}}
};
