/* crash.c  Tries to read the memory of the kernel. */
#include "user.h"

void main(void) {
    say("Reading the kernel's first byte.\n");
    say_number(*(volatile char *)0x10000);
    say("\nIt worked, which it should not.\n");
}
