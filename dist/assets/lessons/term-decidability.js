'use strict';
;(function(){
 termCases(['Always stops','May run forever'],[
 ['Is 91 a prime number? Try every divisor from 2 to 90.',0,'There are only finitely many divisors to try. It finds 7 × 13.'],
 ['Does this text contain the word “moon”? Read it from beginning to end.',0,'A text has an end, so the search has one too.'],
 ['Does the program ever print “moon”? Run it and watch.',1,'If it prints the word, you stop. If it never does, you wait without end.'],
 ['Is there an even number above 2 that is not the sum of two primes? Try 4, 6, 8 and so on.',1,'If one exists, the search will find it. If none exists, it never ends. Nobody knows which is the case.']])
})()
