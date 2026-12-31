; hello.asm  A complete program for a computer with no operating system.
; The firmware loads these 512 bytes at address 0x7C00 and jumps to them.
bits 16                     ; the processor starts out pretending to be a 1978 chip
org 0x7C00                  ; tell the assembler where the code will sit

    xor ax, ax              ; AX = 0
    mov ds, ax              ; count data addresses from 0
    mov si, text            ; SI points at the first letter
    cld                     ; make LODSB move forward through memory
next:
    lodsb                   ; AL = the letter at SI, then SI = SI + 1
    test al, al             ; is it the zero that ends the text?
    jz done
    mov ah, 0x0E            ; ask for "print one letter"
    mov bx, 0x0007          ; on page 0, in light gray
    int 0x10                ; call the video service of the BIOS
    jmp next
done:
    hlt                     ; sleep until something happens
    jmp done                ; then sleep again

text: db "Nobody here but us.", 0

times 510-($-$$) db 0       ; fill up to byte 510 with zeros
dw 0xAA55                   ; the mark that says "this disk can start"
