// Loaded by the opt-in simulator test after boot. Receive only game audio,
// without requesting microphone, system playback or speech recognition access.
(() => {
  const capture = window.previewAudio = {speeches: [], tracks: [], done: false};
  const call = window.native.call.bind(window.native);
  window.native.call = function(name,args) {
    if (!capture.done && name === 'speak') capture.speeches.push({time: Date.now(), ...args});
    return call(name,args);
  };
  const contexts = new Map();
  const original = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function(destination, ...rest) {
    const result = original.call(this,destination,...rest);
    const ac = this.context;
    if (!capture.done && destination === ac.destination) {
      if (!contexts.has(ac)) {
        const track = {rate:ac.sampleRate, chunks:[], start:null};
        const recorder = ac.createScriptProcessor(4096,1,1);
        // Output is left silent. All source nodes still feed their original destination.
        recorder.onaudioprocess = e => {
          if (capture.done) return;
          if (!track.start) track.start = Date.now() - 4096000 / track.rate;
          track.chunks.push(e.inputBuffer.getChannelData(0).slice());
        };
        original.call(recorder,destination);
        contexts.set(ac,recorder);
        capture.tracks.push(track);
      }
      original.call(this,contexts.get(ac));
    }
    return result;
  };
  capture.data = (index,start) => {
    const a=capture.tracks[index].chunks.slice(start,start+24);
    return btoa(a.map(x=>String.fromCharCode(...new Uint8Array(x.buffer))).join(''));
  };
  document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
  return true;
})()
