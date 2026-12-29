/* memory.c  Hands out 4 KB frames and builds an address space per process. */
#include "kernel.h"

#define PRESENT 1u
#define WRITE   2u
#define USER    4u
#define BIG     0x80u               /* one entry that covers 4 MB */
#define LIMIT   0x08000000u         /* Pebble uses the first 128 MB at most */

/* One entry of the map that boot.asm collected at address 0x500. */
typedef struct { u32 base, base_high, length, length_high, type, extra; } Region;

static void *free_list;             /* each free frame points to the next */
static u32 free_frames;
u32 kernel_space[1024] __attribute__((aligned(4096)));

void frame_give(void *frame) {
    *(void **)frame = free_list;
    free_list = frame;
    free_frames++;
}

void *frame_take(void) {
    if (!free_list) return 0;
    u32 *frame = free_list;
    free_list = *(void **)frame;
    free_frames--;
    for (int i = 0; i < 1024; i++) frame[i] = 0;    /* no old secrets */
    return frame;
}

void memory_init(void) {
    u32 count = *(u32 *)0x500;
    const Region *map = (const Region *)0x504;
    for (u32 i = 0; i < count; i++) {
        if (map[i].type != 1 || map[i].base_high) continue;     /* 1 = usable */
        u32 from = map[i].base, to = from + map[i].length;
        if (map[i].length_high || to < from || to > LIMIT) to = LIMIT;
        if (from < 0x100000) from = 0x100000;   /* leave the first megabyte */
        for (u32 a = (from + PAGE - 1) & ~(PAGE - 1); a < to && to - a >= PAGE; a += PAGE)
            frame_give((void *)a);
    }

    /* The kernel sees physical memory at its real addresses. The USER bit
       is missing, so a program that tries to look here causes a trap. */
    for (u32 i = 0; i < LIMIT >> 22; i++)
        kernel_space[i] = i << 22 | BIG | WRITE | PRESENT;
    u32 cr4, cr0;
    __asm__ volatile("mov %%cr4, %0" : "=r"(cr4));
    __asm__ volatile("mov %0, %%cr4" : : "r"(cr4 | 0x10));      /* allow BIG */
    space_use(kernel_space);
    __asm__ volatile("mov %%cr0, %0" : "=r"(cr0));
    __asm__ volatile("mov %0, %%cr0" : : "r"(cr0 | 0x80010000u)); /* paging on */
    print("memory: %d KB free in %d frames\n", (int)(free_frames * 4), (int)free_frames);
}

void space_use(u32 *space) {
    __asm__ volatile("mov %0, %%cr3" : : "r"(space) : "memory");
}

u32 *space_new(void) {
    u32 *space = frame_take();
    if (space)                      /* every space contains the kernel */
        for (u32 i = 0; i < LIMIT >> 22; i++) space[i] = kernel_space[i];
    return space;
}

/* Find the entry for one address. The top 10 bits choose a table, the next
   10 bits choose a page in it, and the last 12 are the place in the page. */
static u32 *entry(u32 *space, u32 address, int create) {
    u32 *slot = &space[address >> 22];
    if (!(*slot & PRESENT)) {
        void *table = create ? frame_take() : 0;
        if (!table) return 0;
        *slot = (u32)table | USER | WRITE | PRESENT;
    }
    return (u32 *)(*slot & ~0xFFFu) + (address >> 12 & 1023);
}

int space_map(u32 *space, u32 address) {
    u32 *e = entry(space, address, 1);
    if (!e) return 0;
    if (*e & PRESENT) return 1;
    void *frame = frame_take();
    if (!frame) return 0;
    *e = (u32)frame | USER | WRITE | PRESENT;
    return 1;
}

/* Translate a program's address by hand. Returns 0 if it owns no such page. */
u8 *space_find(u32 *space, u32 address) {
    if (address < USER_BASE || address >= USER_STACK) return 0;
    u32 *e = entry(space, address, 0);
    if (!e || !(*e & PRESENT)) return 0;
    return (u8 *)(*e & ~0xFFFu) + (address & 0xFFF);
}

void space_free(u32 *space) {
    for (u32 i = USER_BASE >> 22; i < 1024; i++) {
        if (!(space[i] & PRESENT)) continue;
        u32 *table = (u32 *)(space[i] & ~0xFFFu);
        for (int k = 0; k < 1024; k++)
            if (table[k] & PRESENT) frame_give((void *)(table[k] & ~0xFFFu));
        frame_give(table);
    }
    frame_give(space);
}
