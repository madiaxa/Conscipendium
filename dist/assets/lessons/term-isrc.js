'use strict';
;(function(){
 termCases(['New code','Keep the code'],[
 ['The same recording appears on a second streaming service.',1,'Nothing in the recording has changed, so its plays should be counted together.'],
 ['A version with another singer.',0,'It is a different recording of the same composition.'],
 ['A shorter edit for the radio.',0,'An edit that changes what is heard gets its own code.'],
 ['The track is moved from place 3 to place 7 on a new album.',1,'The code follows the recording and not its place on an album.']])
})()
