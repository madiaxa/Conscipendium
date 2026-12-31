; files.asm  Copies finished programs and texts into the kernel.
bits 32
global files, file_count
section .rodata
%macro ENTRY 2                      ; name, file on the building computer
    %%name: db %1
    times 16-($-%%name) db 0        ; every name takes 16 bytes
    dd %%begin, %%end
    [section .data]
    %%begin: incbin %2
    %%end:
    __?SECT?__                      ; go back to the table
%endmacro
align 4
files:
    ENTRY "shell",      "shell.bin"
    ENTRY "primes",     "primes.bin"
    ENTRY "crash",      "crash.bin"
    ENTRY "readme.txt", "readme.txt"
files_end:
file_count: dd (files_end - files) / 24
