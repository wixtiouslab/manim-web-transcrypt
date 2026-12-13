(() => {
  const canvas = document.getElementById('canvas'), wrap = document.getElementById('canvasWrap'), ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const controls = ['gravity','size','speed','count'].map($);
  const colors = ['#d6f47b','#a899e7','#f6a49a','#f2ce79','#91cfc5','#e6a7d1','#9eb8ef'];
  let balls = [], width = 0, height = 0, paused = false, last = 0, accumulator = 0, touched = false;
  const rand = (a,b) => a + Math.random() * (b-a);
  function resize() {
    const rect = wrap.getBoundingClientRect(), ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    balls.forEach(b => { b.r = Math.min(b.r, width/2, height/2); b.x = Math.max(b.r, Math.min(width-b.r,b.x)); b.y = Math.max(b.r, Math.min(height-b.r,b.y)); });
    draw();
  }
  function addBall(x = rand(40, Math.max(41,width-40)), y = rand(35, Math.max(36,height*.4))) {
    const r = Math.min(+$('size').value * rand(.8,1.15), width/2, height/2);
    balls.push({x:Math.max(r,Math.min(width-r,x)), y:Math.max(r,Math.min(height-r,y)), vx:rand(-2.4,2.4), vy:rand(-2,1), r, color:colors[Math.floor(Math.random()*colors.length)]});
  }
  function updateCount() { $('count').value = balls.length; $('countValue').textContent = balls.length; $('canvasCount').textContent = `${balls.length} BALL${balls.length === 1 ? '' : 'S'} IN PLAY`; fill($('count')); $('hint').classList.toggle('hidden', touched || balls.length > 0); }
  function fill(input) { input.style.setProperty('--fill', `${(input.value-input.min)/(input.max-input.min)*100}%`); }
  function step() {
    const gravity = +$('gravity').value * .14;
    for (const b of balls) {
      b.vy += gravity; b.x += b.vx; b.y += b.vy;
      if (b.x-b.r < 0) { b.x=b.r; b.vx=Math.abs(b.vx)*.92; }
      if (b.x+b.r > width) { b.x=width-b.r; b.vx=-Math.abs(b.vx)*.92; }
      if (b.y-b.r < 0) { b.y=b.r; b.vy=Math.abs(b.vy)*.92; }
      if (b.y+b.r > height) { b.y=height-b.r; b.vy=-Math.abs(b.vy)*.88; b.vx*=.998; if (Math.abs(b.vy)<.13) b.vy=0; }
    }
    for (let i=0;i<balls.length;i++) for(let j=i+1;j<balls.length;j++) {
      const a=balls[i], b=balls[j], dx=b.x-a.x, dy=b.y-a.y, distance=Math.hypot(dx,dy), min=a.r+b.r;
      if(distance >= min) continue;
      const nx=distance ? dx/distance : 1, ny=distance ? dy/distance : 0, overlap=min-distance;
      const ma=a.r*a.r, mb=b.r*b.r, total=ma+mb;
      a.x-=nx*overlap*mb/total; a.y-=ny*overlap*mb/total; b.x+=nx*overlap*ma/total; b.y+=ny*overlap*ma/total;
      const relative=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
      if(relative<0){const impulse=-(1+.92)*relative/(1/ma+1/mb); a.vx-=impulse*nx/ma; a.vy-=impulse*ny/ma; b.vx+=impulse*nx/mb; b.vy+=impulse*ny/mb;}
    }
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    balls.forEach(b=>{ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fillStyle=b.color;ctx.fill();ctx.beginPath();ctx.arc(b.x-b.r*.28,b.y-b.r*.32,b.r*.17,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.32)';ctx.fill();});
  }
  function frame(time) { if(!last)last=time; const delta=Math.min((time-last)/16.667,3);last=time;if(!paused){accumulator+=delta*(+$('speed').value);while(accumulator>=1){step();accumulator--;}draw();}requestAnimationFrame(frame); }
  controls.forEach(el => {fill(el);el.addEventListener('input',()=>{fill(el);if(el.id==='gravity')$('gravityValue').textContent=(+el.value).toFixed(1);if(el.id==='size')$('sizeValue').textContent=el.value<19?'Small':el.value>29?'Large':'Medium';if(el.id==='speed')$('speedValue').textContent=(+el.value).toFixed(1)+'×';if(el.id==='count'){const target=+el.value;while(balls.length<target)addBall();balls.length=target;touched=true;updateCount();draw();}})});
  canvas.addEventListener('pointerdown',e=>{if(balls.length>=50)return;const rect=canvas.getBoundingClientRect();addBall(e.clientX-rect.left,e.clientY-rect.top);touched=true;updateCount();draw();});
  $('pauseBtn').addEventListener('click',()=>{paused=!paused;$('pauseText').textContent=paused?'Resume':'Pause';$('pauseIcon').textContent=paused?'▶':'Ⅱ';$('stageStatus').textContent=paused?'SIMULATION PAUSED':'SIMULATION RUNNING';});
  $('clearBtn').addEventListener('click',()=>{balls=[];touched=false;updateCount();draw();});
  window.addEventListener('resize',resize);resize();for(let i=0;i<8;i++)addBall();updateCount();requestAnimationFrame(frame);
})();
