import {FilesetResolver,PoseLandmarker} from '@mediapipe/tasks-vision';
export type Point={x:number;y:number};
export class MotionEngine {
 private model?:PoseLandmarker; private stream?:MediaStream; private last=-1; private lastRun=0; private smooth:Point[]=[];
 private bounds?:{x:number;y:number;w:number;h:number}; private samples:Point[][]=[];
 hands:Point[]=[]; visible=false; calibrated=false;
 constructor(private video:HTMLVideoElement){}
 async start(facingMode:string){
  this.stop();
  try {
   if(!this.model){const files=await FilesetResolver.forVisionTasks('./wasm'); this.model=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'./models/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5});}
   this.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facingMode},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}}});
   this.video.srcObject=this.stream; await this.video.play();
  }catch(e){this.stop();throw e;}
 }
 resetCalibration(){this.bounds=undefined;this.samples=[];this.calibrated=false;this.smooth=[];this.hands=[];}
 tick(now:number,calibrating:boolean){
  if(!this.model||this.video.readyState<2||!this.stream)return;
  if(now-this.lastRun<50||this.video.currentTime===this.last)return;
  this.lastRun=now;this.last=this.video.currentTime;
  const p=this.model.detectForVideo(this.video,now).landmarks[0];
  this.visible=!!p&&[11,12,23,24].every(i=>(p[i].visibility??0)>.5);
  if(!this.visible){this.hands=[];this.smooth=[];return;}
  const point=(i:number)=>({x:1-p[i].x,y:p[i].y});
  if(calibrating&&!this.calibrated&&[15,16,11,12,23,24].every(i=>(p[i].visibility??0)>.6)){
   this.samples.push([15,16,11,12,23,24].map(point));
   if(this.samples.length>=25){const all=this.samples.flat();const xs=all.map(q=>q.x),ys=all.map(q=>q.y);const x=Math.max(0,Math.min(...xs)-.12),y=Math.max(0,Math.min(...ys)-.22);const right=Math.min(1,Math.max(...xs)+.12),bottom=Math.min(1,Math.max(...ys)+.18);this.bounds={x,y,w:Math.max(.25,right-x),h:Math.max(.3,bottom-y)};this.calibrated=true;}
  }
  const b=this.bounds??{x:0,y:0,w:1,h:1};const clamp=(v:number)=>Math.max(0,Math.min(1,v));
  this.hands=[15,16].flatMap((i,j)=>{if((p[i].visibility??0)<.55){delete this.smooth[j];return [];}const q=point(i);const n={x:clamp((q.x-b.x)/b.w),y:clamp((q.y-b.y)/b.h)};const old=this.smooth[j];const s=old?{x:old.x*.35+n.x*.65,y:old.y*.35+n.y*.65}:n;this.smooth[j]=s;return [s];});
 }
 stop(){this.stream?.getTracks().forEach(t=>t.stop());this.stream=undefined;this.video.srcObject=null;this.last=-1;this.visible=false;this.resetCalibration();}
 destroy(){this.stop();this.model?.close();this.model=undefined;}
}
