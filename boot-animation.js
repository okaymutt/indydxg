(() => {
const canvas = document.getElementById('startup-canvas');
const sound = document.getElementById('startup-sound');
const startup = document.getElementById('startup-screen');
const g = canvas?.getContext('2d');
if (!g || !sound || !startup) return;
const duration = 11.45;
  /* Responsive full-screen rendering */
  
  function resizeBootCanvas() {
  
      const ratio = Math.min(
          window.devicePixelRatio || 1,
          2
      );
  
      canvas.width = Math.round(
          window.innerWidth * ratio
      );
  
      canvas.height = Math.round(
          window.innerHeight * ratio
      );
  
  }
  
  resizeBootCanvas();
  
  window.addEventListener(
      'resize',
      resizeBootCanvas
  );
  
const clamp = x => Math.max(0, Math.min(1, x));
function ease(x) { x = clamp(x); return x*x*(3-2*x); }
function glow(x,y,r,inner,outer) {
  const gradient = g.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,inner);
  gradient.addColorStop(1,outer);
  return gradient;
}

const impact = 4.97;
const shots = [
    [0,     45,  45, 510, -.035, 1, .12],
    [1.35,  95,  65, 510, -.025, 1, .17],
    [2.40, 180, 105, 502,  .015, 1, .29],
    [3.20, 290, 155, 456,  .045, 1, .34],
    [3.83, 390, 198, 326,  .075, 1, .30],
    [4.34, 465, 220, 183,  .030, 1, .22],
    [4.70, 480, 221, 146,     0, 1, .16],
    [10.45,480, 221, 146,     0, 1, .16]
];
const logo = new Image();
logo.src = 'images/muttxp-logo.png';
function sampleShot(t) {
  const next = shots.findIndex(shot => shot[0] > t);
  if (next < 0) return shots.at(-1).slice(1);
  const a = shots[next-1], b = shots[next];
  const u = (t-a[0])/(b[0]-a[0]);
  return a.slice(1).map((value,i) => value+(b[i+1]-value)*u);
}
function wash(x,y,r,alpha) {
  g.fillStyle=glow(x,y,r,'rgba(255,255,255,'+alpha+')','rgba(255,255,255,0)');
  g.fillRect(0,0,960,540);
}

function drawBadge(size, brightness, t) {
  const startTurn = .13 + .40*ease(t/2.4);
  const rolling = clamp((t-2.40)/2.30);
  const yaw = startTurn + (2*Math.PI-.53)*ease(rolling);
  const pitch = -.28*Math.sin(Math.PI*rolling);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cx = Math.cos(pitch), sx = Math.sin(pitch);
  const half = size*.5;
  const depth = size*.058;
  const distance = size*2.75;
  function project(x,y,z) {
    const rx=x*cy+z*sy;
    const rz=-x*sy+z*cy;
    const ry=y*cx-rz*sx;
    const zz=y*sx+rz*cx;
    const scale=distance/(distance-zz);
    return {x:rx*scale,y:ry*scale,z:zz};
  }
  const outline=[];
  const radius=half*.36;
  for (let corner=0;corner<4;corner++) {
    const a=corner*Math.PI/2;
    const mx=(corner===0||corner===3 ? 1 : -1)*(half-radius);
    const my=(corner<2 ? 1 : -1)*(half-radius);
    for(let i=0;i<=8;i++) {
      const angle=a+i*Math.PI/16;
      outline.push([mx+radius*Math.cos(angle),my+radius*Math.sin(angle)]);
    }
  }
  const front=outline.map(([x,y])=>project(x,y,depth));
  const back=outline.map(([x,y])=>project(x,y,-depth));
  const sides=front.map((a,i)=>{
    const k=(i+1)%front.length;
    return [a,front[k],back[k],back[i]];
  }).sort((a,b)=>a.reduce((z,p)=>z+p.z,0)-b.reduce((z,p)=>z+p.z,0));
  for(const [a,b,c,d] of sides) {
    const light=Math.round(brightness*(80+128*Math.abs(b.x-a.x)/(Math.hypot(b.x-a.x,b.y-a.y)||1)));
    g.fillStyle='rgb('+light+','+light+','+light+')';
    g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(c.x,c.y);g.lineTo(d.x,d.y);g.closePath();g.fill();
  }
  const face=cy>=0;
  const z=face?depth:-depth;
  const border=face?front:back;
  g.save();
  g.beginPath();g.moveTo(border[0].x,border[0].y);
  for(const point of border.slice(1))g.lineTo(point.x,point.y);
  g.closePath();g.clip();
  g.filter='grayscale(1) brightness('+brightness*(face?1:.43)+')';
  const slices=72;
  const strip=size/slices;
  for(let i=0;i<slices;i++) {
    const localX=-half+i*strip;
    const a=project(localX,-half,z);
    const b=project(localX+strip,-half,z);
    const d=project(localX,half,z);
    const source=face?i:slices-1-i;
    g.save();
    if(face) {
      g.transform((b.x-a.x)/strip,(b.y-a.y)/strip,(d.x-a.x)/size,(d.y-a.y)/size,a.x,a.y);
    } else {
      g.transform((a.x-b.x)/strip,(a.y-b.y)/strip,(d.x-a.x)/size,(d.y-a.y)/size,b.x,b.y);
    }
    const pixelWidth=logo.naturalWidth/slices;
    const overlap=source===slices-1?0:.13;
    g.drawImage(logo,source*pixelWidth,0,pixelWidth*(1+overlap),logo.naturalHeight,0,0,strip*(1+overlap),size);
    g.restore();
  }
  g.restore();
}
function draw(t) {

    const scale = Math.min(
        canvas.width / 960,
        canvas.height / 540
    );

    const offsetX = (canvas.width - 960 * scale) / 2;
    const offsetY = (canvas.height - 540 * scale) / 2;

    g.setTransform(1, 0, 0, 1, 0, 0);
    
    const gradient = g.createRadialGradient(
        canvas.width * .5,
        canvas.height * .43,
        0,
        canvas.width * .5,
        canvas.height * .43,
        Math.max(canvas.width, canvas.height) * .65
    );
    
    gradient.addColorStop(0, '#454545');
    gradient.addColorStop(.25, '#252525');
    gradient.addColorStop(.55, '#101010');
    gradient.addColorStop(1, '#000000');
    
    g.fillStyle = gradient;
    
    g.fillRect(0, 0, canvas.width, canvas.height);

    const vignette = g.createRadialGradient(
    canvas.width * .5,
    canvas.height * .45,
    Math.min(canvas.width, canvas.height) * .08,
    canvas.width * .5,
    canvas.height * .5,
    Math.max(canvas.width, canvas.height) * .72
  );
  
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(.72, 'rgba(0,0,0,.10)');
  vignette.addColorStop(1, 'rgba(0,0,0,.42)');
  
  g.fillStyle = vignette;
  g.fillRect(0, 0, canvas.width, canvas.height);

    g.setTransform(
        scale, 0,
        0, scale,
        offsetX, offsetY
    );
  const [x,y,baseSize,angle,width,unlit] = sampleShot(t);
  const elapsed = t - impact;
  const reveal = elapsed >= 0 ? ease(elapsed / .20) : 0;
  const brightness = reveal;
  const rebound = elapsed >= 0 ? .12*Math.exp(-elapsed*8)*Math.sin(elapsed*27) : 0;
  const size = baseSize*(1+rebound);
  const exit = 0;
  wash(
      250 + 230 * ease(t / 4.5),
      72 + 146 * ease(t / 4.7),
      440,
      .04 + .08 * ease((t - .8) / 3.5)
  );
  g.save();
  g.translate(x,y);
  g.rotate(angle);
  g.scale(width,1);
  if (logo.complete && logo.naturalWidth) {
    g.shadowColor = 'rgba(255,255,255,.39)';
    g.shadowBlur = elapsed >= 0
      ? 20 * ease(elapsed / .18)
      : 10 * ease((t - 1.2) / 1.2) * (1 - ease((t - 4.2) / .8));
  
    if (t >= 4.7) {
      g.filter = 'grayscale(1) brightness(' + brightness + ')';
      g.drawImage(logo, -size / 2, -size / 2, size, size);
    } else {
      drawBadge(size, brightness, t);
    }
  
    const sheen = clamp((t - 1.3) / 1.35) * (1 - ease((t - 4.55) / .65));
    if (sheen > 0) {
      const shine = g.createLinearGradient(
        -size * .95, -size * .35,
         size * .95,  size * .35
      );
  
      shine.addColorStop(0, 'rgba(255,255,255,0)');
      shine.addColorStop(.42, 'rgba(255,255,255,0)');
      shine.addColorStop(.50, 'rgba(255,255,255,' + (.10 + .18 * sheen) + ')');
      shine.addColorStop(.58, 'rgba(255,255,255,0)');
      shine.addColorStop(1, 'rgba(255,255,255,0)');
  
      g.save();
      g.globalCompositeOperation = 'screen';
      g.rotate(-.58 + .18 * Math.sin(t * 1.7));
      g.fillStyle = shine;
      g.fillRect(-size, -size, size * 2, size * 2);
      g.restore();
    }
  }
  g.restore();
  const sweep = ease((t-1.44)/.35)*(1-ease((t-3.57)/.52));
  if (sweep > 0) {
    g.save();
    g.globalCompositeOperation='screen';
    const sx = 710-637*clamp((t-1.66)/2.04);
    const sy = 244+57*Math.sin((t-1.72)*2.3);
    wash(sx,sy,215,.51*sweep);
    wash(sx,sy,77,.66*sweep);
    g.translate(sx,sy);
    g.rotate(-.91+.24*(t-2));
    const beam=g.createLinearGradient(0,-18,0,18);
    beam.addColorStop(0,'transparent');
    beam.addColorStop(.5,'rgba(255,255,255,'+(.54*sweep)+')');
    beam.addColorStop(1,'transparent');
    g.restore();
  }
  const ringLeadIn = 4.18;
  const ringLength = 1.05;
  
  if (t >= ringLeadIn && t < ringLeadIn + ringLength) {
    const ringT = clamp((t - ringLeadIn) / ringLength);
    const preImpact = t < impact;
    const spinPhase = preImpact
      ? ease(clamp((t - ringLeadIn) / (impact - ringLeadIn)))
      : ease(clamp((t - impact) / .72));
  
    const ringY = y - 18 + 10 * spinPhase;
  
    let radius;
    let alpha;
    let lineWidth;
    let spin;
    let squash;
  
    if (preImpact) {
      radius = 44 + 32 * spinPhase;
      alpha = .08 + .78 * spinPhase;
      lineWidth = 2.5 + 2.6 * spinPhase;
      spin = (-1.05 + 2.25 * spinPhase) * Math.PI;
      squash = .72 + .18 * spinPhase;
    } else {
      const burst = ease(clamp((t - impact) / .72));
      radius = 76 + 155 * burst;
      alpha = .92 * (1 - burst);
      lineWidth = 5.2 - 3.6 * burst;
      spin = (1.25 + 2.6 * burst) * Math.PI;
      squash = .90 + .10 * (1 - burst);
    }
  
    g.save();
    g.translate(x, ringY);
    g.rotate(spin);
    g.scale(1, squash);
  
    g.strokeStyle = 'rgba(255,255,255,' + alpha + ')';
    g.lineWidth = lineWidth;
    g.shadowColor = '#fff';
    g.shadowBlur = 16 + 12 * alpha;
  
    g.beginPath();
    g.ellipse(0, 0, radius, radius, 0, 0, Math.PI * 2);
    g.stroke();
  
    g.restore();
  }
  if (elapsed >= 0 && elapsed < .55) {
    const pulse = Math.exp(-elapsed * 6.8);
    wash(x, y, 120, .34 * pulse);
    wash(x, y, 210, .20 * pulse);
  }
  g.save();
  
  const textReveal = ease((elapsed - .55) / .42);
  
  g.globalAlpha = textReveal;
  g.textAlign = 'center';
  
  g.shadowColor = 'rgba(255,255,255,.18)';
  g.shadowBlur = 10 * textReveal;
  
  g.fillStyle = '#ffffff';
  g.font = '600 62px system-ui';
  g.fillText('MUTT XP', 480, 363);
  
  g.fillStyle = '#bbbbbb';
  g.font = '500 13px system-ui';
  g.fillText('P E R S X N A L   M E D I A   S Y S T E M', 480, 395);
  
  g.restore();
  if (exit>0) {
    g.save();
    g.globalAlpha=exit;
    g.fillStyle='#424242';g.fillRect(0,0,960,540);
    wash(475,159,460,.76);
    const floor=g.createLinearGradient(0,303,0,540);
    floor.addColorStop(0,'#777');floor.addColorStop(.38,'#3c3c3c');floor.addColorStop(1,'#191919');
    g.fillStyle=floor;
    g.beginPath();g.moveTo(0,333);g.quadraticCurveTo(480,258,960,333);
    g.lineTo(960,540);g.lineTo(0,540);g.closePath();g.fill();
    if (logo.complete && logo.naturalWidth) {
      g.filter='grayscale(1)';
      g.drawImage(logo,845,426,40,40);
    }
    g.restore();
  }
}

function soundtrack(audio, at) {
  const mix = audio.createGain();
  mix.gain.value=.36;
  mix.connect(audio.destination);
  function tone(type, frequency, endFrequency, onset, attack, length, level, pan=0) {
    const when=at+onset;
    if (when < audio.currentTime) return;
    const oscillator=audio.createOscillator();
    const envelope=audio.createGain();
    const stereo=audio.createStereoPanner();
    oscillator.type=type;
    oscillator.frequency.setValueAtTime(frequency,when);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency,when+length);
    envelope.gain.setValueAtTime(.0001,when);
    envelope.gain.exponentialRampToValueAtTime(level,when+attack);
    envelope.gain.exponentialRampToValueAtTime(.0001,when+length);
    stereo.pan.value=pan;
    oscillator.connect(envelope).connect(stereo).connect(mix);
    oscillator.start(when); oscillator.stop(when+length);
  }
  tone('sine',38,65,0,1.35,4.85,.52);
  tone('triangle',63,230,.85,2.65,4.05,.24,-.5);
  tone('sine',94,378,1.3,2.5,3.65,.21,.55);
  tone('sine',140,47,4.97,.016,1.25,.57);
  for (const [note, offset, pan] of [[261.63,0,-.25],[392,.13,.24],[587.33,.29,-.2],[783.99,.29,.29]]) {
    tone('sine',note,note,4.97+offset,.032,3.2,.27,pan);
    tone('sine',note*2.01,note*2.01,4.97+offset,.014,1.3,.09,-pan);
  }
}

window.MUTTXPBootAnimation = {
  async play() {
    try {
      const loaded = await Promise.race([
        logo.decode().then(() => true),
        new Promise(resolve => setTimeout(() => resolve(false), 1500)),
      ]);
      if (!loaded) return;
    } catch {
      return;
    }

    draw(0);
    startup.classList.add('boot-playing');
    const startedAt = performance.now();
    let audio;
    let finished = false;
    let scheduled = false;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    function scheduleSound() {
      if (scheduled || finished || audio.state !== 'running') return;
      scheduled = true;
      sound.hidden = true;
      const seconds = (performance.now() - startedAt) / 1000;
      soundtrack(audio, audio.currentTime + .025 - seconds);
    }
    async function enableSound() {
      try {
        audio ||= new AudioContextClass();
        await audio.resume();
        scheduleSound();
      } catch {
        sound.hidden = true;
      }
    }
    
    sound.hidden = true;

    return new Promise(resolve => {
      let frame;
      function complete() {
        if (finished) return;
        finished = true;
        clearTimeout(deadline);
        cancelAnimationFrame(frame);
        sound.hidden = true;
        sound.removeEventListener('click', enableSound);
        if (audio) audio.close().catch(() => {});
        resolve();
      }
      function tick(now) {
        const t = Math.max(0, (now - startedAt) / 1000);
        try {
          draw(Math.min(t, duration));
        } catch {
          complete();
          return;
        }
        if (t >= duration) complete();
        else frame = requestAnimationFrame(tick);
      }
      const deadline = setTimeout(complete, duration * 1000 + 150);
      frame = requestAnimationFrame(tick);
    });
  },
};
})();
