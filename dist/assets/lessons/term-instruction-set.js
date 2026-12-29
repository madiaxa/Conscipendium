'use strict';
;(function(){
 termCases(['Part of the agreement','Inside the chip'],[
 ['The instruction 0x05 adds two registers.',0,'Programs contain this number and rely on its meaning.'],
 ['An addition takes one clock tick in place of three.',1,'The result is the same and only arrives earlier. Programs do not notice, except for the speed.'],
 ['There are 16 registers that a program can name.',0,'A program uses them by name, so taking some away would break it.'],
 ['The chip works on six instructions at once.',1,'It must still produce the results as if they had run in order.']])
})()
