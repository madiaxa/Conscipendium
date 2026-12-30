.section .boot,"ax"
.code32
.balign 4
header:
    .long 0x1badb002, 0x10000, -(0x1badb002 + 0x10000)
    .long header, header, image_end, memory_end, start
.global start
start:
    cli
    cld
    // Multiboot supplies flat 32-bit segments and zeroes the tail.
    mov $middle, %eax
    or $3, %eax
    mov %eax, root
    mov $leaves, %eax
    or $3, %eax
    mov %eax, middle
    movl $0x83, leaves

    mov %cr4, %eax
    or $0x20, %eax
    mov %eax, %cr4
    mov $root, %eax
    mov %eax, %cr3
    mov $0xc0000080, %ecx
    rdmsr
    or $0x100, %eax
    wrmsr
    lgdt descriptor
    mov %cr0, %eax
    or $0x80000000, %eax
    mov %eax, %cr0
    ljmp $8, $wide
.balign 8
table:
    .quad 0, 0x00af9a000000ffff, 0x00cf92000000ffff
descriptor:
    .word 23
    .long table
.code64
wide:
    mov $16, %ax
    mov %ax, %ds
    mov %ax, %es
    mov %ax, %ss
    lea stack_top(%rip), %rsp
    xor %ebp, %ebp
    call run
stop:
    hlt
    jmp stop
