'use strict';
// Preloaded only in supervised services; exits on parent disconnect.
// Native Engine SDK server already owns its own IPC stop handler.
let stopping=false;
function shutdown(){
 if(stopping)return;stopping=true;
 if(process.listenerCount('SIGTERM')){process.emit('SIGTERM');return}
 process.exit(0)
}
process.on('message',m=>{if(m==='ttkm:stop')shutdown()});
process.on('disconnect',shutdown);
// Bridge is synchronous while exporting; queued SIGINT is handled after its transaction and lock cleanup.
process.on('SIGINT',()=>{if(!process.listenerCount('SIGTERM'))shutdown()});
