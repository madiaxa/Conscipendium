/* traps.c  Decides what happens when a program is interrupted. */
#include "kernel.h"

extern const u32 trap_table[49];
volatile u32 ticks;

/* Segments. Paging does the real work, so each one covers everything.
   The difference between them is the ring: 0 for the kernel, 3 for programs. */
static struct { u32 low, high; } gdt[6] = {
    {0, 0},
    {0x0000FFFF, 0x00CF9A00}, {0x0000FFFF, 0x00CF9200},     /* ring 0 */
    {0x0000FFFF, 0x00CFFA00}, {0x0000FFFF, 0x00CFF200},     /* ring 3 */
    {0, 0},                                                 /* the TSS */
};
/* The processor looks here for the stack to use when a program traps. */
static struct { u32 link, esp0, ss0, rest[23]; } tss;
static struct { u16 low, segment, flags, high; } idt[129];

typedef struct __attribute__((packed)) { u16 limit; u32 base; } Pointer;

static void gate(int n, u32 handler, u32 ring) {
    idt[n].low = (u16)handler;
    idt[n].segment = 0x08;
    idt[n].flags = (u16)(0x8E00 | ring << 13);  /* interrupts off on entry */
    idt[n].high = (u16)(handler >> 16);
}

void set_kernel_stack(u32 top) { tss.esp0 = top; }

void traps_init(void) {
    u32 t = (u32)&tss;
    tss.ss0 = 0x10;
    gdt[5].low = (sizeof tss - 1) | t << 16;
    gdt[5].high = (t >> 16 & 0xFF) | 0x8900 | (t & 0xFF000000);
    Pointer g = {sizeof gdt - 1, (u32)gdt};
    __asm__ volatile("lgdt %0; ltr %w1" : : "m"(g), "r"(0x28));

    for (int i = 0; i < 48; i++) gate(i, trap_table[i], 0);
    gate(0x80, trap_table[48], 3);      /* the one door programs may use */
    Pointer p = {sizeof idt - 1, (u32)idt};
    __asm__ volatile("lidt %0" : : "m"(p));

    /* The interrupt controllers start out using numbers 8 to 15, which
       belong to processor errors. Move them to 32 to 47. */
    out8(0x20, 0x11); out8(0xA0, 0x11);
    out8(0x21, 32);   out8(0xA1, 40);
    out8(0x21, 4);    out8(0xA1, 2);
    out8(0x21, 1);    out8(0xA1, 1);
    out8(0x21, 0xFC); out8(0xA1, 0xFF); /* let in only timer and keyboard */

    out8(0x43, 0x34);                   /* timer: 1193182 / 11932 = 100 Hz */
    out8(0x40, 11932 & 0xFF); out8(0x40, 11932 >> 8);
    while (in8(0x64) & 1) in8(0x60);    /* forget keys pressed earlier */
}

/* The keyboard sends the position of a key, not its letter. */
static const char plain[] =
    "\0\0331234567890-=\b\tqwertyuiop[]\n\0asdfghjkl;'`\0\\zxcvbnm,./\0*\0 ";
static const char shifted[] =
    "\0\033!@#$%^&*()_+\b\tQWERTYUIOP{}\n\0ASDFGHJKL:\"~\0|ZXCVBNM<>?\0*\0 ";
static char keys[64];
static u32 key_in, key_out;

static void keyboard(void) {
    static int shift;
    u8 code = in8(0x60);
    u8 key = code & 0x7F;               /* the top bit means "released" */
    if (key == 42 || key == 54) { shift = !(code & 0x80); return; }
    if (code & 0x80 || key >= sizeof plain) return;
    char c = (shift ? shifted : plain)[key];
    if (!c || key_in - key_out == sizeof keys) return;
    keys[key_in++ % sizeof keys] = c;
    wake_all(WAIT_KEY);
}

int key_take(void) {
    return key_in == key_out ? -1 : keys[key_out++ % sizeof keys];
}

static const char *const reasons[] = {
    "division by zero", "debug", "NMI", "breakpoint", "overflow", "bounds",
    "unknown instruction", "no FPU", "double fault", "", "bad TSS",
    "missing segment", "stack fault", "forbidden action", "page fault"
};

/* Every trap arrives here, with interrupts off. */
void trap(Frame *f) {
    int from_program = (f->cs & 3) == 3;
    if (f->number == 48) { syscall(f); return; }
    if (f->number >= 32) {
        if (f->number >= 40) out8(0xA0, 0x20);
        out8(0x20, 0x20);               /* tell the controller we heard it */
        if (f->number == 32) { ticks++; wake_all(WAIT_TIME); }
        if (f->number == 33) keyboard();
        /* Take the processor away from a program at every tick. */
        if (f->number == 32 && from_program) schedule();
        return;
    }
    u32 address = f->eip;
    const char *why = f->number < 15 ? reasons[f->number] : "processor error";
    if (f->number == 14) __asm__ volatile("mov %%cr2, %0" : "=r"(address));
    if (!from_program) panic(why, address);
    print("\nstopped a program: %s at %x\n", why, address);
    process_end(-1);
}
