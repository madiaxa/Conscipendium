/* console.c  Puts text on the screen and on the serial port. */
#include "kernel.h"

/* In text mode the screen is memory. Each of the 80 x 25 places takes two
   bytes: the letter, then its color. */
static volatile u16 *const screen = (u16 *)0xB8000;
static int row, column;

void console_init(void) {
    for (int i = 0; i < 80 * 25; i++) screen[i] = 0x0700 | ' ';
    out8(0x3F9, 0);                         /* serial port: no interrupts */
    out8(0x3FB, 0x80);                      /* unlock the speed setting */
    out8(0x3F8, 3); out8(0x3F9, 0);         /* 115200 / 3 = 38400 bits/s */
    out8(0x3FB, 3);                         /* 8 bits, no parity, 1 stop */
}

static void serial(char c) {
    while (!(in8(0x3FD) & 0x20)) { }        /* wait until it can take more */
    out8(0x3F8, (u8)c);
}

void put(char c) {
    if (c == '\n') serial('\r');
    serial(c);
    if (c == '\n') { column = 0; row++; }
    else if (c == '\b') { if (column) column--; }
    else { screen[row * 80 + column] = 0x0700 | (u8)c; column++; }
    if (column == 80) { column = 0; row++; }
    if (row == 25) {                        /* move every line up by one */
        for (int i = 0; i < 80 * 24; i++) screen[i] = screen[i + 80];
        for (int i = 80 * 24; i < 80 * 25; i++) screen[i] = 0x0700 | ' ';
        row = 24;
    }
    u32 at = (u32)(row * 80 + column);      /* move the blinking cursor */
    out8(0x3D4, 14); out8(0x3D5, (u8)(at >> 8));
    out8(0x3D4, 15); out8(0x3D5, (u8)at);
}

static void number(u32 n, u32 base) {
    if (n >= base) number(n / base, base);
    put("0123456789abcdef"[n % base]);
}

void print(const char *format, ...) {
    __builtin_va_list next;
    __builtin_va_start(next, format);
    for (const char *p = format; *p; p++) {
        if (*p != '%') { put(*p); continue; }
        p++;
        if (*p == 's') {
            const char *s = __builtin_va_arg(next, const char *);
            while (*s) put(*s++);
        } else if (*p == 'd') {
            int n = __builtin_va_arg(next, int);
            if (n < 0) put('-');
            number(n < 0 ? 0u - (u32)n : (u32)n, 10);
        } else if (*p == 'x') {
            print("0x");
            number(__builtin_va_arg(next, u32), 16);
        } else put(*p);
    }
    __builtin_va_end(next);
}

void panic(const char *why, u32 detail) {
    __asm__ volatile("cli");
    print("\nPebble has stopped: %s (%x)\n", why, detail);
    for (;;) __asm__ volatile("hlt");
}

/* The compiler may call these three by itself, so they must exist. */
void *memset(void *to, int value, u32 n) {
    u8 *p = to;
    while (n--) *p++ = (u8)value;
    return to;
}
void *memcpy(void *to, const void *from, u32 n) {
    u8 *p = to; const u8 *q = from;
    while (n--) *p++ = *q++;
    return to;
}
int same(const char *a, const char *b) {
    while (*a && *a == *b) { a++; b++; }
    return *a == *b;
}
