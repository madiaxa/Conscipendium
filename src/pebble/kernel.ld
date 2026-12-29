/* kernel.ld  Tells the linker where each part of the kernel goes. */
ENTRY(start)
SECTIONS
{
    . = 0x10000;                        /* the address boot.asm jumps to */
    .text   : { entry.o(.text) *(.text*) }
    .rodata : { *(.rodata*) }
    /* .bss holds variables that start at zero. Placed inside .data,
       its zeros become part of the file, so nobody has to clear it. */
    .data   : { *(.data*) *(.bss*) *(COMMON) }
    /DISCARD/ : { *(.eh_frame*) *(.note*) *(.comment*) }
    ASSERT(. < 0x20000, "The kernel no longer fits in the 64 KB that boot.asm reads.")
}
