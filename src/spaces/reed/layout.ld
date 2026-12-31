ENTRY(start)
SECTIONS {
    . = 0x100000;
    .boot : { KEEP(*(.boot)) }
    .text : { *(.text .text.*) }
    .rodata : { *(.rodata .rodata.*) }
    .data : { *(.data .data.*) *(.got .got.*) BYTE(0) }
    image_end = .;
    .bss (NOLOAD) : {
        *(.bss .bss.*) *(COMMON)
        . = ALIGN(4096);
        root = .; . += 4096;
        middle = .; . += 4096;
        leaves = .; . += 4096;
        stack_bottom = .; . += 65536;
        stack_top = .;
    }
    memory_end = .;
    ASSERT(memory_end < 0x200000, "Reed exceeds the boot mapping")
    /DISCARD/ : { *(.eh_frame*) *(.comment*) *(.note*) }
}
