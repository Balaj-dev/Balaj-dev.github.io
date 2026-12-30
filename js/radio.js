(() => {
 const radio = document.querySelector('#radio');
 const hint = radio.querySelector('.radio-hint span');
 const audio = document.querySelector('#soundtrack');
 const stop = document.querySelector('#stop-song');
 audio.volume = 0.42;

 function update() {
   const active = !audio.paused;
   const action = active ? 'Pause' : audio.currentTime > 0 ? 'Resume' : 'Play';
   radio.classList.toggle('playing', active);
   hint.textContent = action.toLowerCase() + ' song';
   radio.title = action + ' song · Loser · Tame Impala';
   radio.setAttribute('aria-label', radio.title);
   stop.hidden = !active && audio.currentTime === 0;
 }
 radio.onclick = async () => {
   if (!audio.paused) return audio.pause();
   try {
     await audio.play();
   } catch (error) {
     if (error.name === 'AbortError') return;
     update();
     hint.textContent = 'try again';
     document.querySelector('#toast').textContent = 'Audio unavailable. Tap the radio to retry.';
   }
 };
 stop.onclick = () => {
   audio.pause();
   audio.currentTime = 0;
   update();
 };
 for (const event of ['play', 'pause', 'ended', 'seeked']) audio.addEventListener(event, update);
 audio.onplaying = () => {
   const toast = document.querySelector('#toast');
   if (toast.textContent.startsWith('Audio unavailable')) toast.textContent = '';
 };
 update();
})();
