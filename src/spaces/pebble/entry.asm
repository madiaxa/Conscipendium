; entry.asm  The parts of the kernel that C cannot express.
bits 32
global start, trap_table, trap_return, switch_stack
extern kmain, trap

section .text
start:                          ; must come first in the file
    mov esp, boot_stack_top
    call kmain
.hang:
    hlt
    jmp .hang

; Every kind of trap gets a small stub. The processor pushes an error code
; for some traps, so the other stubs push a 0 to keep the layout the same.
%macro STUB 1
trap_%1:
  %if %1 != 8 && (%1 < 10 || %1 > 14) && %1 != 17
    push dword 0
  %endif
    push dword %1
    jmp trap_common
%endmacro
%assign n 0
%rep 49                         ; 0 to 31 processor, 32 to 47 devices, 48 calls
STUB n
%assign n n+1
%endrep

trap_common:
    pushad                      ; save the eight general registers
    push ds
    mov ax, 0x10                ; use the kernel's data segment
    mov ds, ax
    mov es, ax
    cld
    push esp                    ; argument for trap(): where all this is saved
    call trap
    add esp, 4
trap_return:                    ; a new process begins its life here
    pop eax
    mov ds, ax
    mov es, ax
    popad
    add esp, 8                  ; drop the trap number and the error code
    iret                        ; back to whatever was interrupted

; void switch_stack(unsigned *old, unsigned new)
; Saves the registers a C function must preserve, then changes stacks.
; The return at the end belongs to the other process.
switch_stack:
    mov eax, [esp + 4]
    mov edx, [esp + 8]
    push ebx
    push esi
    push edi
    push ebp
    mov [eax], esp
    mov esp, edx
    pop ebp
    pop edi
    pop esi
    pop ebx
    ret

section .rodata
trap_table:
%assign n 0
%rep 49
    dd trap_%+n
%assign n n+1
%endrep

section .bss
align 16
boot_stack: resb 4096
boot_stack_top:
