/* process.c  Processes, the scheduler and the system calls. */
#include "kernel.h"

extern void trap_return(void);
extern void switch_stack(u32 *old, u32 new);

typedef struct {
    int state, id, parent, code;    /* code is what it returned at the end */
    u32 until;                      /* when WAIT_TIME should finish */
    u32 *space;                     /* its page directory */
    u8 *stack;                      /* its stack inside the kernel */
    u32 saved;                      /* where that stack was left */
} Process;

static Process table[16];
static Process *current;
static u32 boot_stack;
static int next_id = 1;

static void clear_away(Process *p) { frame_give(p->stack); p->state = FREE; }

int process_start(const char *name, int has_parent) {
    const File *file = 0;
    for (u32 i = 0; i < file_count; i++)
        if (same(files[i].name, name)) file = &files[i];
    if (!file || (u32)(file->end - file->start) < 16
        || *(const u32 *)file->start != 0x4C424550) return -1;  /* "PEBL" */

    Process *p = 0;
    for (int i = 0; i < 16; i++) {
        if (table[i].state == ENDED && !table[i].parent) clear_away(&table[i]);
        if (table[i].state == FREE) p = &table[i];
    }
    if (!p) return -1;
    p->space = space_new();
    p->stack = frame_take();
    if (!p->space || !p->stack) goto full;

    /* Copy the program into pages of its own, then give it a stack page. */
    u32 size = (u32)(file->end - file->start);
    for (u32 i = 0; i < size; i++) {
        if (i % PAGE == 0 && !space_map(p->space, USER_BASE + i)) goto full;
        *space_find(p->space, USER_BASE + i) = file->start[i];
    }
    if (!space_map(p->space, USER_STACK - PAGE)) goto full;

    /* Build the frame that a trap would have left if this program had been
       interrupted just before its first instruction. */
    Frame *f = (Frame *)(p->stack + PAGE) - 1;
    f->ds = f->ss = 0x23;                   /* data segment, ring 3 */
    f->cs = 0x1B;                           /* code segment, ring 3 */
    f->eip = USER_BASE + 16;                /* after the mark "PEBL" */
    f->esp = USER_STACK;
    f->eflags = 0x202;                      /* interrupts on */
    u32 *s = (u32 *)f;
    *--s = (u32)trap_return;                /* where switch_stack returns to */
    s -= 4;                                 /* its four saved registers, 0 */
    p->saved = (u32)s;
    p->id = next_id++;
    p->parent = has_parent ? current->id : 0;
    p->state = READY;
    return p->id;

full:                                       /* out of memory: undo it all */
    if (p->space) space_free(p->space);
    if (p->stack) frame_give(p->stack);
    p->space = 0; p->stack = 0;
    return -1;
}

void wake_all(int reason) {
    for (int i = 0; i < 16; i++) {
        if (table[i].state != reason) continue;
        if (reason == WAIT_TIME && (int)(ticks - table[i].until) < 0) continue;
        table[i].state = READY;
    }
}

/* Choose the next ready process in turn and continue it. */
void schedule(void) {
    int at = current ? (int)(current - table) : 15;
    for (;;) {
        for (int i = 1; i <= 16; i++) {
            Process *p = &table[(at + i) % 16];
            if (p->state != READY) continue;
            if (p == current) return;
            u32 *old = current ? &current->saved : &boot_stack;
            current = p;
            set_kernel_stack((u32)p->stack + PAGE);
            space_use(p->space);
            switch_stack(old, p->saved);
            return;                 /* we are back, perhaps much later */
        }
        /* Nobody can run. Sleep until a device interrupts. */
        __asm__ volatile("sti; hlt; cli");
    }
}

void run(void) {
    if (process_start("shell", 0) < 0) panic("no shell", 0);
    schedule();
}

static void wait_for(int reason) { current->state = reason; schedule(); }

void process_end(int code) {
    if (current->id == 1) panic("the shell ended", (u32)code);
    for (int i = 0; i < 16; i++)            /* its children are on their own */
        if (table[i].parent == current->id) table[i].parent = 0;
    space_use(kernel_space);
    space_free(current->space);
    current->code = code;
    /* We are still standing on our kernel stack, so somebody else has to
       clear it away. That is the parent, or process_start above. */
    wake_all(WAIT_CHILD);
    wait_for(ENDED);
}

/* Copy between the kernel and a program, one checked byte at a time. A
   program could pass any address, including one that belongs to the kernel. */
static int copy_in(char *to, u32 from, u32 n) {
    for (u32 i = 0; i < n; i++) {
        u8 *p = space_find(current->space, from + i);
        if (!p) return 0;
        to[i] = (char)*p;
    }
    return 1;
}
static int copy_out(u32 to, const void *from, u32 n) {
    for (u32 i = 0; i < n; i++) {
        u8 *p = space_find(current->space, to + i);
        if (!p) return 0;
        *p = ((const u8 *)from)[i];
    }
    return 1;
}

static int wait_child(int id) {
    for (;;) {
        Process *child = 0;
        for (int i = 0; i < 16; i++)
            if (table[i].state != FREE && table[i].id == id
                && table[i].parent == current->id) child = &table[i];
        if (!child) return -1;
        if (child->state == ENDED) {
            clear_away(child);
            return child->code;
        }
        wait_for(WAIT_CHILD);
    }
}

/* Copy a short text that ends in a zero. */
static int copy_name(char to[16], u32 from) {
    for (u32 i = 0; i < 16; i++) {
        if (!copy_in(to + i, from + i, 1)) return 0;
        if (!to[i]) return 1;
    }
    return 0;
}

/* The contents of one file, up to 64 bytes from a given place. */
static int file_read(const char *name, u32 from, u32 to) {
    for (u32 i = 0; i < file_count; i++) {
        if (!same(files[i].name, name)) continue;
        u32 size = (u32)(files[i].end - files[i].start);
        u32 n = from >= size ? 0 : size - from < 64 ? size - from : 64;
        return copy_out(to, files[i].start + from, n) ? (int)n : -1;
    }
    return -1;
}

/* A program puts a number in EAX and up to three values in EBX, ECX and EDX,
   then executes INT 0x80. The answer goes back to it in EAX. */
void syscall(Frame *f) {
    u32 a = f->ebx, b = f->ecx, c = f->edx;
    int answer = -1;
    char name[16], letter;

    switch (f->eax) {
    case 0:                                         /* leave(code) */
        process_end((int)a);
        break;
    case 1:                                         /* write(text, length) */
        for (answer = 0; (u32)answer < b; answer++) {
            if (!copy_in(&letter, a + (u32)answer, 1)) { answer = -1; break; }
            put(letter);
        }
        break;
    case 2:                                         /* key() */
        while ((answer = key_take()) < 0) wait_for(WAIT_KEY);
        break;
    case 3:                                         /* start(name, alone) */
        if (copy_name(name, a)) answer = process_start(name, !b);
        break;
    case 4:                                         /* wait(id) */
        answer = wait_child((int)a);
        break;
    case 5:                                         /* sleep(hundredths) */
        current->until = ticks + a;
        wait_for(WAIT_TIME);
        answer = 0;
        break;
    case 6:                                         /* file_name(n, to) */
        if (a < file_count && copy_out(b, files[a].name, 16))
            answer = (int)(files[a].end - files[a].start);
        break;
    case 7:                                         /* file_read(name, from, to) */
        if (copy_name(name, a)) answer = file_read(name, b, c);
        break;
    }
    f->eax = (u32)answer;
}
