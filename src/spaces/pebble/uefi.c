/* uefi.c  The same greeting for a computer with modern firmware.
   The firmware reads this program from a FAT file system. It starts it in
   64-bit mode and passes a table of services. */
typedef unsigned short char16;              /* UEFI text uses 16-bit letters */

typedef struct Console Console;
struct Console {
    void *reset;
    unsigned long long (*print)(Console *, const char16 *);
};
typedef struct {
    char header[24];
    void *vendor; unsigned revision;
    void *in_handle, *in, *out_handle;
    Console *out;                           /* the rest is not needed here */
} SystemTable;

unsigned long long efi_main(void *image, SystemTable *system) {
    (void)image;
    system->out->print(system->out, L"Nobody here but us.\r\n");
    for (;;) __asm__ volatile("hlt");
}
