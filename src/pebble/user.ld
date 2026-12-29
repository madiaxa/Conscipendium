/* user.ld  Places one program at 1 GB, after 16 bytes that begin with PEBL. */
SECTIONS
{
    . = 0x40000000;
    .text : { LONG(0x4C424550) . = ALIGN(16); *(.start) *(.text*) *(.rodata*) *(.data*) *(.bss*) *(COMMON) }
    /DISCARD/ : { *(.eh_frame*) *(.note*) *(.comment*) }
}
