/* kernel.c  The first C function of the kernel. */
#include "kernel.h"

#ifndef STAGE
#define STAGE 4
#endif

void kmain(void) {
    console_init();
    print("Pebble\n");
    if (STAGE == 1) return;         /* text on the screen, nothing more */

    traps_init();
    if (STAGE == 2) {               /* a clock and a keyboard */
        __asm__ volatile("sti");
        for (;;) {
            __asm__ volatile("cli");
            int c = key_take();
            __asm__ volatile("sti");
            if (c >= 0) print("%d: key %d\n", (int)ticks, c);
            else __asm__ volatile("hlt");
        }
    }

    memory_init();
    if (STAGE == 3) {               /* paging, tested by breaking it */
        print("reading an address that is not there\n");
        print("%d\n", *(volatile int *)0x50000000);
    }

    run();                          /* programs, starting with the shell */
}
