/* kernel.h  Everything the parts of the kernel need to know of each other. */
#pragma once
typedef unsigned char  u8;
typedef unsigned short u16;
typedef unsigned int   u32;

#define PAGE       4096u
#define USER_BASE  0x40000000u      /* programs live from 1 GB upward */
#define USER_STACK 0x40100000u      /* the top of a program's stack */

/* What a stub in entry.asm has saved, lowest address first. */
typedef struct {
    u32 ds;
    u32 edi, esi, ebp, unused, ebx, edx, ecx, eax;
    u32 number, error;
    u32 eip, cs, eflags, esp, ss;   /* pushed by the processor */
} Frame;

/* Talk to a device through a numbered port. */
static inline void out8(u16 port, u8 value) {
    __asm__ volatile("outb %0, %1" : : "a"(value), "Nd"(port));
}
static inline u8 in8(u16 port) {
    u8 value;
    __asm__ volatile("inb %1, %0" : "=a"(value) : "Nd"(port));
    return value;
}

/* console.c */
void console_init(void);
void put(char c);
void print(const char *format, ...);    /* knows %s, %d and %x */
__attribute__((noreturn)) void panic(const char *why, u32 detail);

/* memory.c */
void  memory_init(void);
void *frame_take(void);                 /* one empty 4 KB page, or 0 */
void  frame_give(void *frame);
u32  *space_new(void);                  /* a page directory for one process */
int   space_map(u32 *space, u32 address);
u8   *space_find(u32 *space, u32 address);
void  space_free(u32 *space);
void  space_use(u32 *space);
extern u32 kernel_space[1024];

/* traps.c */
void traps_init(void);
void set_kernel_stack(u32 top);
int  key_take(void);                    /* the next key, or -1 */
extern volatile u32 ticks;              /* hundredths of a second since start */

/* process.c */
int  process_start(const char *name, int has_parent);
void process_end(int code);
void schedule(void);
void wake_all(int reason);
void syscall(Frame *f);
void run(void);
enum { FREE, READY, WAIT_KEY, WAIT_CHILD, WAIT_TIME, ENDED };

/* files.asm  A read-only file system that is part of the kernel. */
typedef struct { char name[16]; const u8 *start, *end; } File;
extern const File files[];
extern const u32 file_count;

int same(const char *a, const char *b);
