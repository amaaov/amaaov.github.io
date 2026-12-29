// Some browsers expose only a subset of system media controls.
function optional(apply) {
  try { apply(); } catch {}
}

export function radioSession(actions) {
  const audio=navigator.audioSession,media=navigator.mediaSession;
  const previous=audio?.type;
  if(audio) optional(()=>audio.type="playback");
  if(media) {
    optional(()=>media.metadata=new MediaMetadata({title:"Sewing radio",album:"Stitch Studio"}));
    for(const [name,handler] of Object.entries(actions))
      optional(()=>media.setActionHandler(name,handler));
  }
  return {
    update(paused) {
      if(media) optional(()=>media.playbackState=paused?"paused":"playing");
    },
    close() {
      if(audio) optional(()=>audio.type=previous);
      if(!media) return;
      for(const name of Object.keys(actions)) optional(()=>media.setActionHandler(name,null));
      optional(()=>media.playbackState="none");
      optional(()=>media.metadata=null);
    }
  };
}
