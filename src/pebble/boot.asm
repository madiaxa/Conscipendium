; boot.asm  The boot loader of Pebble. 512 bytes, loaded by the BIOS at 0x7C00.
; It reads the kernel from the disk, asks how much memory there is,
; switches the processor to 32-bit mode and jumps to the kernel.
bits 16
org 0x7C00

KERNEL   equ 0x10000            ; where the kernel goes in memory
MEMMAP   equ 0x500              ; where the kernel expects the memory map
READS    equ 4                  ; four reads of 32 sectors = 64 KB

start:
    cli                         ; no interruptions while we set up
    xor ax, ax
    mov ds, ax                  ; all segments count from 0
    mov es, ax
    mov ss, ax
    mov sp, 0x7C00              ; the stack grows down from below our code
    sti
    cld
    mov [drive], dl             ; the BIOS left the number of our disk in DL

    ; 1. Read the kernel, which starts at the second sector of the disk.
    mov cx, READS
read:
    push cx
    mov si, packet
    mov ah, 0x42                ; BIOS disk service, "extended read"
    mov dl, [drive]
    int 0x13
    jc fail                     ; the carry flag reports an error
    add word [packet.segment], 0x400    ; 32 sectors x 512 bytes = 16 KB further
    add dword [packet.sector], 32
    pop cx
    loop read

    ; 2. Collect the memory map, one 24-byte entry at a time.
    mov di, MEMMAP + 4
    xor ebx, ebx                ; 0 means "start at the first entry"
    xor bp, bp                  ; BP counts the entries
map:
    mov eax, 0xE820
    mov edx, 0x534D4150         ; the letters SMAP, a password for this service
    mov ecx, 24
    int 0x15
    jc mapped
    inc bp
    add di, 24
    test ebx, ebx               ; 0 again means that was the last one
    jnz map
mapped:
    mov [MEMMAP], bp
    mov word [MEMMAP + 2], 0

    ; 3. Open address line 20, which old machines hold shut above 1 MB.
    in al, 0x92
    or al, 2
    and al, 0xFE                ; bit 0 would restart the computer
    out 0x92, al

    ; 4. Enter 32-bit protected mode.
    cli                         ; the BIOS handlers are useless from here on
    lgdt [gdt_pointer]
    mov eax, cr0
    or eax, 1
    mov cr0, eax
    jmp 0x08:protected          ; a far jump loads the code segment

fail:
    mov si, message
.next:
    lodsb
    test al, al
    jz .stop
    mov ah, 0x0E
    mov bx, 7
    int 0x10
    jmp .next
.stop:
    hlt
    jmp .stop

bits 32
protected:
    mov ax, 0x10                ; the data segment, third entry of the table
    mov ds, ax
    mov es, ax
    mov fs, ax
    mov gs, ax
    mov ss, ax
    mov esp, 0x7C00
    jmp KERNEL                  ; the kernel's first instruction

align 8
gdt:                            ; three segments: none, code, data
    dq 0
    dq 0x00CF9A000000FFFF       ; code: all 4 GB, ring 0
    dq 0x00CF92000000FFFF       ; data: all 4 GB, ring 0
gdt_pointer:
    dw $ - gdt - 1
    dd gdt

align 4
packet:                         ; the request form for the disk service
    db 16, 0                    ; its size
    dw 32                       ; sectors to read
    dw 0                        ; offset in the segment
.segment:
    dw KERNEL >> 4              ; segment 0x1000 means address 0x10000
.sector:
    dq 1                        ; first sector, counted from 0

drive:   db 0
message: db "Cannot read the kernel.", 0

times 510-($-$$) db 0
dw 0xAA55
