'use strict';
;(function(){
 termCases(['Same shape','Different shapes'],[
 ['The letters C and L.',0,'Both are a single bent line with two ends. Straighten them and they match.'],
 ['The letters O and D.',0,'Both are closed loops. Corners do not count.'],
 ['The letters T and L.',1,'T has a point where three branches meet. L has none, and bending cannot create one.'],
 ['A ball and the surface of a doughnut.',1,'Every loop on a ball can shrink to a point. A loop around the hole of the doughnut cannot.'],
 ['A sheet of paper and a plate, both without holes.',0,'The square sheet can be stretched into a round disk.']])
})()
