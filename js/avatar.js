(() => {
  const button = document.querySelector('#avatar');
  const tip = button.querySelector('.avatar-tip span');
  const canvas = button.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const layer = document.createElement('canvas');
  layer.width = layer.height = size;
  const fx = layer.getContext('2d');
  const touch = matchMedia('(hover: none), (pointer: coarse)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const quiet = () => reduced.matches || document.body.classList.contains('paused');
  const names = ['Balaj', 'Spider-Man', 'Iron Man'];
  const forms = [];
  let visible = false, stopped = false, mouse = false, hovering = false;
  let current = 0, hero = 1, x = 300, y = 195, fade = 0;
  let timer, frame, pulse = -Infinity;
  const automatic = () => touch.matches && !mouse;

  function draw(image) {
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(image, 0, 0);
  }

  // Brief horizontal displacement. At rest every row returns to its original position.
  function slices(image, strength, time) {
    fx.clearRect(0, 0, size, size);
    if (!strength) return fx.drawImage(image, 0, 0);
    for (let row = 0; row < size; row += 8) {
      const noise = Math.sin(row * 78.31 + Math.floor(time / 38) * 137.7);
      const dx = Math.round(noise ** 9 * strength * 12) * 4;
      fx.drawImage(image, 0, row, size, 8, dx, row, size, 8);
    }
  }

  function request() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function render(now) {
    frame = 0;
    const full = automatic();
    const goal = hovering && !full ? 1 : 0;
    const strength = quiet() ? 0 : Math.max(0, 1 - Math.max(0, now - pulse) / 210);
    if (full) {
      slices(forms[current], strength, now);
      draw(layer);
      if (strength) request();
      return;
    }
    draw(forms[0]);
    fade = quiet() ? goal : fade + (goal - fade) * .3;
    if (Math.abs(fade - goal) < .01) fade = goal;
    if (!fade) return;

    // Use the same soft mask for subtraction and addition to preserve edge transparency.
    const mask = ctx.createRadialGradient(x, y, 0, x, y, 232);
    for (const [offset, alpha] of [[0,1],[.38,1],[.53,.89],[.7,.46],[.89,.06],[1,0]]) {
      mask.addColorStop(offset, 'rgba(0,0,0,' + alpha * fade + ')');
    }
    slices(forms[hero], strength * .55, now);
    fx.globalCompositeOperation = 'destination-in';
    fx.fillStyle = mask;
    fx.fillRect(0, 0, size, size);
    fx.globalCompositeOperation = 'source-over';
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(layer, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    if (fade !== goal || strength) request();
  }

  function advance() {
    current = (current + 1) % forms.length;
    pulse = performance.now();
    sync();
  }

  function sync() {
    clearTimeout(timer);
    const full = automatic();
    if (full && visible && !document.hidden && !quiet() && !stopped) {
      timer = setTimeout(advance, 1500);
    }
    tip.textContent = full ? (quiet() ? 'next' : stopped ? 'resume' : 'pause') : 'hover me';
    button.setAttribute('aria-label', full
      ? names[current] + ' portrait. ' + (quiet() ? 'Next portrait' : stopped ? 'Resume animation' : 'Pause animation')
      : 'Balaj’s portrait. Hover or press Enter to reveal alternating suits.');
    button.classList.toggle('active', hovering && !full);
    request();
  }

  function move(e) {
    const box = canvas.getBoundingClientRect();
    x = (e.clientX - box.left) * size / box.width;
    y = (e.clientY - box.top) * size / box.height;
    pulse = performance.now();
    request();
  }

  function enter(e) {
    if (e.pointerType !== 'mouse') return;
    mouse = true;
    if (!hovering) hero = 3 - hero;
    hovering = true;
    move(e);
    sync();
  }

  function leave() {
    hovering = mouse = false;
    pulse = -Infinity;
    sync();
  }

  function start() {
    button.addEventListener('pointerenter', enter);
    button.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') hovering ? move(e) : enter(e);
    });
    button.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse') leave();
    });
    button.addEventListener('click', e => {
      if (automatic()) {
        if (quiet()) return advance();
        stopped = !stopped;
        pulse = -Infinity;
        return sync();
      }
      if (e.detail && hovering) return;
      x = 300; y = 195;
      hero = 3 - hero;
      hovering = true;
      pulse = performance.now();
      sync();
    });
    button.addEventListener('blur', leave);
    button.addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .25;
      if (!visible) current = 0;
      sync();
    }, {threshold: .25}).observe(button);
    let paused = quiet();
    new MutationObserver(() => {
      if (paused !== quiet()) { paused = quiet(); sync(); }
    }).observe(document.body, {attributes:true, attributeFilter:['class']});
    document.addEventListener('visibilitychange', sync);
    touch.addEventListener('change', leave);
    reduced.addEventListener('change', sync);
    sync();
  }

  // Each suit has its own silhouette. Crop the supplied pixel art at the
  // shoulders and finish the portraits with a stepped, floating bust edge.
  function suit(pen, image, index) {
    pen.save();
    const cut = new Path2D('M0 0H640V546H620V555H598V565H572V575H548V585H524V595H492V605H456V615H410V623H230V615H180V605H145V595H112V585H85V575H60V565H34V555H0Z');
    pen.clip(cut);
    pen.imageSmoothingEnabled = false;
    if (index === 1) {
      pen.translate(320, 302);
      pen.scale(.88, .784);
      pen.translate(-372, -411);
      const shape = new Path2D('M280 350H438V407H455V416H465V425H475V434H499V443H509V451H519V460H544V468H562V486H605V495H614V504H649V513H675V522H685V531H695V540H705V558H713V577H722V611H730V760H735V850H32V612H41V595H50V585H59V568H68V559H85V549H110V540H130V531H156V522H166V514H183V504H209V495H218V486H235V477H244V468H253V459H262V451H271V434H280Z');
      pen.strokeStyle = '#090b1c';
      pen.lineWidth = 10;
      pen.stroke(shape);
      pen.clip(shape);
      pen.drawImage(image, 0, 0);
    } else {
      // The Iron Man reference ends just below the collar. Continue the
      // breastplate and arms on a 5px grid using the reference's palette.
      pen.scale(5, 5);
      const fill = (color, path) => {
        pen.fillStyle = color;
        pen.fill(new Path2D(path));
      };
      fill('#0a0817','M1 90H127V130H1Z');
      for (let side = 0; side < 2; side++) {
        pen.save();
        if (side) { pen.translate(128, 0); pen.scale(-1, 1); }
        fill('#66082e','M1 92H23V102H21V108H18V113H15V120H1Z');
        fill('#b5083a','M1 94H15V97H19V103H16V107H13V110H1Z');
        fill(side ? '#ff9424' : '#ec1233','M1 96H5V106H4V111H1Z');
        fill('#850633','M20 95H65V128H23V118H18V110H21V104H23V99H20Z');
        fill('#ce0036','M21 96H65V120H33V118H27V115H23V107H26V101H21Z');
        fill('#ed1030','M26 98H64V114H43V112H34V109H30V102H26Z');
        fill('#180820','M19 115H25V118H33V120H42V122H51V126H47V124H38V122H30V120H22V118H19Z');
        fill(side ? '#ffb525' : '#fe5b1d','M23 97H48V99H31V101H27V99H23Z');
        pen.restore();
      }
      pen.save();
      pen.scale(128/736, .15);
      pen.translate(0, -83);
      pen.clip(new Path2D('M0 548H24V529H43V511H62V495H79V478H98V462H116V447H135V430H161V439H183V454H217V433H245V397H452V459H528V449H578V463H605V478H627V495H650V525H671V536H704V553H736V736H0Z'));
      pen.drawImage(image, 0, 0);
      pen.restore();
      // Bridge the helmet and gorget without repeating the source chin.
      fill("#10091a", "M42 52H88V69H85V72H81V75H76V77H58V75H53V72H48V68H45V62H42Z");
      fill("#74062d", "M44 55H87V64H85V68H82V71H78V73H75V75H57V73H53V70H49V66H46V61H44Z");
      fill("#ea1334", "M80 56H87V63H84V67H80V70H76V72H71V70H75V67H78V61H80Z");
      fill("#ffb025", "M86 56H88V63H85V66H83V62H86Z");
      fill("#180c22", "M50 61H79V65H75V69H71V71H58V69H54V66H50Z");
      fill("#420922", "M18 94H24V97H31V99H42V101H48V103H31V101H25V99H18Z");
      fill("#ff9e1a", "M80 101H95V99H104V96H110V99H105V102H96V104H80Z");
      // Stepped concentric rings keep the reactor crisp at small sizes.
      for (const [radius, color] of [[14,'#10091a'],[12,'#832043'],[11,'#0b1931'],[9,'#058abe'],[8,'#73ebff'],[6,'#faffff']]) {
        pen.fillStyle = color;
        for(let j = -radius; j < radius; j++) {
          const w = Math.round(Math.sqrt(radius ** 2 - (j + .5) ** 2));
          pen.fillRect(64-w, 108+j, w*2, 1);
        }
      }
    }
    pen.restore();
  }

  // Paths follow the pixel steps of each supplied mask in its native JPEG coordinates.
  const masks = [
    null,
    {
      origin: [354, 79], scale: [1.12, .916],
      path: 'M307 80 H394 V89 H411 V98 H429 V106 H438 V115 H447 V133 H455 V151 H464 V203 H473 V274 H464 V318 H455 V344 H446 V362 H438 V380 H429 V398 H411 V406 H394 V423 H386 V433 H324 V425 H306 V407 H297 V397 H280 V371 H271 V353 H262 V335 H254 V317 H245 V274 H236 V204 H245 V159 H254 V141 H263 V115 H272 V106 H280 V98 H289 V89 H307 Z'
    },
    {
      origin: [380, 14], scale: [.68, .57],
      path: 'M326 14 H441 V22 H467 V30 H492 V39 H510 V48 H518 V56 H526 V65 H534 V83 H543 V100 H559 V210 H569 V218 H577 V235 H586 V324 H578 V341 H568 V360 H552 V377 H534 V395 H518 V413 H502 V439 H486 V466 H477 V502 H468 V527 H450 V543 H426 V557 H410 V566 H368 V576 H344 V590 H315 V580 H298 V561 H289 V534 H280 V519 H265 V493 H256 V465 H246 V437 H237 V413 H221 V398 H212 V377 H203 V359 H189 V343 H181 V327 H174 V236 H182 V219 H190 V210 H203 V102 H212 V83 H221 V73 H237 V56 H253 V47 H264 V39 H288 V30 H308 V22 H326 Z'
    }
  ];

  function prepare(image, index) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = size;
    const pen = sprite.getContext('2d');
    if (!index) {
      pen.drawImage(image, 0, 0, size, size);
      return sprite;
    }
    suit(pen, image, index);
    // Allow a small pixel overhang while keeping the shoulders aligned to the hoodie.
    const contour = document.createElement('canvas');
    contour.width = contour.height = size;
    const edge = contour.getContext('2d');
    for (let dx = -12; dx <= 12; dx += 6) {
      for (let dy = -12; dy <= 12; dy += 6) {
        if (Math.hypot(dx, dy) <= 13) edge.drawImage(forms[0], dx, dy);
      }
    }
    pen.globalCompositeOperation = 'destination-in';
    pen.drawImage(contour, 0, 0);
    pen.globalCompositeOperation = 'source-over';
    const {origin, scale, path} = masks[index];
    pen.translate(303, 10);
    pen.rotate(-.056);
    pen.scale(...scale);
    pen.translate(-origin[0], -origin[1]);
    const outline = new Path2D(path);
    pen.lineWidth = 8 / scale[0];
    pen.strokeStyle = '#0c1019';
    pen.stroke(outline);
    pen.clip(outline);
    pen.drawImage(image, 0, 0);
    const rim = pen.createLinearGradient(origin[0]-130/scale[0],0,origin[0]+130/scale[0],0);
    rim.addColorStop(0, '#58ccac');
    rim.addColorStop(.46, '#10332722');
    rim.addColorStop(1, '#ffad47');
    pen.lineWidth = 9 / scale[0];
    pen.strokeStyle = rim;
    pen.stroke(outline);
    return sprite;
  }

  async function load(file) {
    const image = new Image();
    image.src = 'assets/images/' + file;
    await image.decode();
    return image;
  }

  const original = load('traveller.png').then(image => {
    forms[0] = prepare(image, 0);
    draw(forms[0]);
  });
  Promise.all([original, load('spider-man.jpg'), load('iron-man.jpg')])
    .then(([, spider, iron]) => {
      forms.push(prepare(spider, 1), prepare(iron, 2));
      start();
    }).catch(() => {
      button.disabled = true;
      tip.parentElement.hidden = true;
    });
})();
