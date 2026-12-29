'use strict';
;(function(){
 termCases(['Allowed','Forbidden'],[
 ['J = 1 with odd parity falls to J = 0 with even parity.',0,'J changes by one unit and the parity changes. Both rules are satisfied.'],
 ['J = 2 with odd parity falls to J = 0 with even parity.',1,'The light carries one unit of angular momentum, and two are needed.'],
 ['J = 1 with even parity falls to J = 0 with even parity.',1,'The parity must change in this kind of jump, and here it stays the same.'],
 ['J = 0 with odd parity falls to J = 0 with even parity.',1,'The light has to carry one unit away. From 0 to 0 no unit is available.'],
 ['J = 2 with even parity falls to J = 2 with odd parity.',0,'J may stay the same if it is not 0, because its direction can change. The parity changes.']])
})()
