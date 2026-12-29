'use strict';
;(function(){
 termCases(['Falsifiable','Not falsifiable'],[
 ['Water boils at a lower temperature on a mountain than at the sea.',0,'Boil water in both places and compare. The claim could have failed, and it did not.'],
 ['Everything happens for a reason that we may never know.',1,'If no reason is found, the claim says that it is unknown. No observation can count against it.'],
 ['The Moon is made of cheese.',0,'It is false, and it is falsifiable. Samples from the Moon refuted it.'],
 ['This treatment works, unless the patient’s doubts block it.',1,'Each failure is explained by hidden doubts. It becomes falsifiable once you say how doubts are to be measured beforehand.']])
})()
