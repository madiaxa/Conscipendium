'use strict';
;(function(){
 termCases(['Accept','Refuse'],[
 ['Two references read a list. Both are used to print it. Nothing changes the list.',0,'Any number of readers may share a value while nobody changes it.'],
 ['A reference points to the first item of a list. The list grows. Then the reference is printed.',1,'Growing may move the list, so the reference could point to memory that no longer holds the item.'],
 ['A reference points to the first item and is printed. After that, the list grows.',0,'The reference is no longer needed when the change happens. Borrowing ends at the last use.'],
 ['A function creates a text and returns a reference to it.',1,'The text is thrown away when the function ends, so the reference would point to nothing. Return the text itself.']])
})()
