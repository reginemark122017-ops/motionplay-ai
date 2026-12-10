import {FilesetResolver,PoseLandmarker} from '@mediapipe/tasks-vision';
export type Point={x:number;y:number;id:number};
export function coverPoint(x:number,y:number,w:number,h:number){const s=Math.max(960/w,540/h);return {x:(960/2+(0.5-x)*w*s)/960,y:(540/2+(y-0.5)*h*s)/540};}
export class MotionEngine {
 private model?:PoseLandmarker; private stream?:MediaStream; private last=-1; private lastRun=0; private lastSeen=0; private smooth:Point[]=[]; private samples=0;
 hands:Point[]=[]; visible=false; calibrated=false;
 constructor(private video:HTMLVideoElement){}
 async start(facingMode:string){this.stop();try{if(!this.model){const files=await FilesetResolver.forVisionTasks('./wasm');this.model=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'./models/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5});}this.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facingMode},width:{ideal:960},height:{ideal:540},frameRate:{ideal:30,max:30}}});this.video.srcObject=this.stream;await this.video.play();}catch(e){this.stop();throw e;}}
 resetCalibration(){this.samples=0;this.calibrated=false;this.smooth=[];this.hands=[];}
 tick(now:number,calibrating:boolean){if(!this.model||!this.stream)return;if(now-this.lastSeen>350){this.visible=false;this.hands=[];this.smooth=[];}if(this.video.readyState<2||now-this.lastRun<50||this.video.currentTime===this.last)return;this.lastRun=now;this.last=this.video.currentTime;this.lastSeen=now;const p=this.model.detectForVideo(this.video,now).landmarks[0];this.visible=!!p&&[11,12,23,24].every(i=>(p[i].visibility??0)>.5);if(!this.visible){this.hands=[];this.smooth=[];if(calibrating)this.samples=0;return;}const map=(i:number)=>coverPoint(p[i].x,p[i].y,this.video.videoWidth,this.video.videoHeight);const valid=(i:number)=>{const q=map(i);return (p[i].visibility??0)>.55&&q.x>=0&&q.x<=1&&q.y>=0&&q.y<=1;};if(calibrating&&!this.calibrated){this.samples=[15,16,11,12,23,24].every(valid)?this.samples+1:0;if(this.samples>=25)this.calibrated=true;}this.hands=[15,16].flatMap(i=>{if(!valid(i))return [];const q=map(i),old=this.smooth.find(h=>h.id===i);return [{id:i,x:old?old.x*.2+q.x*.8:q.x,y:old?old.y*.2+q.y*.8:q.y}];});this.smooth=this.hands;}
 stop(){this.stream?.getTracks().forEach(t=>t.stop());this.stream=undefined;this.video.srcObject=null;this.last=-1;this.visible=false;this.resetCalibration();}
 destroy(){this.stop();this.model?.close();this.model=undefined;}
}
