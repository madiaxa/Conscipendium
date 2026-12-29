'use strict';
;(function(){
 termCases(['Says the same','Says something else'],[
 ['If it is a mammal, it is a dog.',1,'This is the converse. A cat is a mammal and not a dog.'],
 ['If it is not a mammal, it is not a dog.',0,'This is the contrapositive. A dog would be a mammal, so whatever is not a mammal cannot be a dog.'],
 ['If it is not a dog, it is not a mammal.',1,'This is called the inverse. The cat refutes it too. It is the contrapositive of the converse.'],
 ['There is no dog that is not a mammal.',0,'This forbids the one case that the rule forbids: a dog without being a mammal.']])
})()
