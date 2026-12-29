'use strict';
;(function(){
 termCases(['Deadlock','No deadlock'],[
 ['Ana holds the pen and waits for the paper. Ben holds the paper and waits for the pen.',0,'Each waits for what the other holds, so neither can go on.'],
 ['Ten people wait at one counter, and the clerk is slow.',1,'This is only a queue. The clerk goes on working, and the line moves.'],
 ['A waits for B, B waits for C, and C is calculating.',1,'The chain ends at someone who can finish. Then B continues, and then A.'],
 ['A waits for B, B waits for C, and C waits for A.',0,'A circle may have any length. Three are enough.']])
})()
