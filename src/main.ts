import {AfterViewInit,Component,ElementRef,OnDestroy,ViewChild,NgZone} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {Capacitor} from '@capacitor/core';
import {ScreenOrientation} from '@capacitor/screen-orientation';
import Phaser from 'phaser';
import {MotionEngine} from './motion';
import {BalloonGame} from './game';
@Component({selector:'app-root',standalone:true,template:`<main><div class="arena"><video #video autoplay muted playsinline></video><div #stage class="stage"></div><header><strong>MotionPlay AI 1.2</strong><select (change)="modeChange($event)" [disabled]="busy"><option value="solo">Solo</option><option value="vs">2P VS</option><option value="coop">2P Co-op</option></select><label><input type="checkbox" checked (change)="gpuChange($event)" [disabled]="busy">GPU</label><button (click)="start()" [disabled]="busy">Camera</button><button (click)="flip()" [disabled]="busy">Flip</button><button (click)="calibrate()" [disabled]="!ready||busy">Calibrate</button><button (click)="play()" [disabled]="!calibrated||busy">Play</button><button (click)="stop()" [disabled]="busy">Stop</button></header><footer>{{status}} · Clear play area; adult supervision.</footer></div></main>`})
class App implements AfterViewInit,OnDestroy {
 @ViewChild('video',{static:true}) video!:ElementRef<HTMLVideoElement>;@ViewChild('stage',{static:true}) stage!:ElementRef<HTMLDivElement>;
 private motion!:MotionEngine;private game!:Phaser.Game;private scene=new BalloonGame();private frame=0;private mode='solo';private gpu=true;private facing='user';private calibrating=false;private dead=false;private lastUi=0;busy=false;ready=false;calibrated=false;status='Press Camera to begin.';
 constructor(private zone:NgZone){}
 ngAfterViewInit(){this.motion=new MotionEngine(this.video.nativeElement);this.game=new Phaser.Game({type:Phaser.AUTO,parent:this.stage.nativeElement,width:960,height:540,transparent:true,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:this.scene});if(Capacitor.isNativePlatform())ScreenOrientation.lock({orientation:'landscape'}).catch(()=>{});this.zone.runOutsideAngular(()=>{const loop=(t:number)=>{if(this.dead)return;try{this.motion.tick(t,this.calibrating);this.scene.hands=this.motion.hands;this.scene.armed=this.calibrated;this.scene.tracking=this.ready&&this.motion.visible&&this.motion.hands.length>0;if(t-this.lastUi>250){this.lastUi=t;this.zone.run(()=>{if(this.calibrating&&this.motion.calibrated){this.calibrating=false;this.calibrated=true;this.status='Ready! Hold hand over PLAY.';}else if(this.ready&&!this.calibrating)this.status=this.motion.visible?(this.calibrated?`Player detected · ${this.motion.delegate} · AI ${this.motion.fps} FPS`:'Press Calibrate, then hold arms out.'):'Step into camera view';});}}catch(e){this.zone.run(()=>{this.stop();this.status=String(e);});}this.frame=requestAnimationFrame(loop);};this.frame=requestAnimationFrame(loop);});}
 async start(){this.busy=true;this.ready=false;this.calibrated=false;this.calibrating=false;this.scene.reset();this.status='Loading local AI and camera…';try{await this.motion.start(this.facing,this.mode==='solo'?1:2,this.gpu);this.ready=true;this.status='Press Calibrate, then hold arms out.';}catch(e){this.status=`Camera/AI error: ${String(e)}`;}finally{this.busy=false;}}
 modeChange(e:Event){this.mode=(e.target as HTMLSelectElement).value;this.scene.mode=this.mode;this.stop();}
 gpuChange(e:Event){this.gpu=(e.target as HTMLInputElement).checked;this.stop();}
 flip(){this.facing=this.facing==='user'?'environment':'user';void this.start();}
 calibrate(){this.scene.reset();this.motion.resetCalibration();this.calibrated=false;this.calibrating=true;this.status='Face camera, hold arms out until ready.';}
 play(){if(this.calibrated)this.scene.begin();}
 stop(){this.motion.stop();this.scene.reset();this.ready=false;this.calibrated=false;this.calibrating=false;this.status='Camera stopped.';}
 ngOnDestroy(){this.dead=true;cancelAnimationFrame(this.frame);this.motion.destroy();this.game.destroy(true);}
}
bootstrapApplication(App).catch(console.error);
