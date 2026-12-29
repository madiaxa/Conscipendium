/* user.h  What a program needs to ask the kernel for things. */
#pragma once
typedef unsigned int u32;

static inline int call(int number, u32 a, u32 b, u32 c) {
    int answer;
    __asm__ volatile("int $0x80" : "=a"(answer)
                     : "a"(number), "b"(a), "c"(b), "d"(c) : "memory");
    return answer;
}
static inline void leave(int code)            { call(0, (u32)code, 0, 0); }
static inline int  write(const char *s, u32 n) { return call(1, (u32)s, n, 0); }
static inline int  key(void)                  { return call(2, 0, 0, 0); }
static inline int  start(const char *name, int alone) { return call(3, (u32)name, (u32)alone, 0); }
static inline int  wait(int id)               { return call(4, (u32)id, 0, 0); }
static inline int  sleep(int hundredths)      { return call(5, (u32)hundredths, 0, 0); }
static inline int  file_name(int n, char to[16]) { return call(6, (u32)n, (u32)to, 0); }
static inline int  file_read(const char *name, int from, char to[64]) {
    return call(7, (u32)name, (u32)from, (u32)to);
}

static inline void say(const char *s) { u32 n = 0; while (s[n]) n++; write(s, n); }
static inline void say_number(int n) {
    char digits[10]; int i = 10;
    do { digits[--i] = (char)('0' + n % 10); n /= 10; } while (n);
    write(digits + i, (u32)(10 - i));
}
static inline int same(const char *a, const char *b) {
    while (*a && *a == *b) { a++; b++; }
    return *a == *b;
}

/* user.ld puts this first, so it is where the kernel begins. */
void main(void);
__attribute__((section(".start"), used)) static void begin(void) { main(); leave(0); }
