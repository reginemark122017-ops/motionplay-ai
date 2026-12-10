export class ArcadeAudio {
 private ctx?:AudioContext; effects=true; music=true; private timer?:number; private step=0;
 unlock(){try{this.ctx??=new AudioContext();void this.ctx.resume().catch(()=>{});}catch{}}
 tone(f:number,d=.12,v=.08,delay=0){const c=this.ctx;if(!c||c.state!=='running')return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay;o.type='sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d);}
 play(kind:string){if(!this.effects)return;const notes:Record<string,number[]>={pop:[650,300],select:[520,780],ready:[440,660,880],count:[440],start:[880,1100],end:[660,520,330],combo:[660,880,1100],hover:[300]};(notes[kind]??[440]).forEach((f,i)=>this.tone(f,.09,.07,i*.075));}
 loop(on:boolean){if(this.timer!==undefined){clearInterval(this.timer);this.timer=undefined;}if(on&&this.music)this.timer=window.setInterval(()=>{const n=[262,330,392,330,294,349,440,349];this.tone(n[this.step++%n.length],.2,.025);},280);}
 destroy(){this.loop(false);void this.ctx?.close();}
}
