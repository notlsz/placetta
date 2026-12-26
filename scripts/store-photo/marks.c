/* Which part of the store each pixel of a photograph shows, and how far off it is: triangles in the camera's own axes,
   nearest first. gcc -O3 -march=native -shared -fPIC marks.c -o marks.so (marks.py does it). */
#include <math.h>
static float mn(float a, float b) { return a < b ? a : b; } static float mx(float a, float b) { return a > b ? a : b; }
/* p: three corners a triangle, x right, y up, z ahead; F: how many picture heights a metre fills at one metre; sy: the lens's shift */
void cast(const float *p, const unsigned char *part, long n, int w, int h, float F, float sy, float near, float *depth, unsigned char *who) {
  for (long t = 0; t < n; t++) {
    float c[4][3]; int k = 0; const float *q = p + t * 9;
    for (int i = 0; i < 3; i++) { const float *a = q + i * 3, *b = q + ((i + 1) % 3) * 3; int ia = a[2] > near, ib = b[2] > near; if (ia) { c[k][0] = a[0]; c[k][1] = a[1]; c[k][2] = a[2]; k++; } if (ia != ib) { float s = (near - a[2]) / (b[2] - a[2]); c[k][0] = a[0] + (b[0] - a[0]) * s; c[k][1] = a[1] + (b[1] - a[1]) * s; c[k][2] = near; k++; } }
    for (int j = 1; j + 1 < k; j++) {
      float *v[3] = { c[0], c[j], c[j + 1] }, X[3], Y[3], Z[3]; for (int i = 0; i < 3; i++) { Z[i] = 1.f / v[i][2]; X[i] = w * .5f + F * h * v[i][0] * Z[i]; Y[i] = h * .5f - h * (F * v[i][1] * Z[i] - sy); }
      float A = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]); if (fabsf(A) < 1e-9f) continue; float iA = 1.f / A;
      int x0 = (int)mx(0, floorf(mn(X[0], mn(X[1], X[2])))), x1 = (int)mn(w - 1, ceilf(mx(X[0], mx(X[1], X[2])))), y0 = (int)mx(0, floorf(mn(Y[0], mn(Y[1], Y[2])))), y1 = (int)mn(h - 1, ceilf(mx(Y[0], mx(Y[1], Y[2]))));
      for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { float px = x + .5f, py = y + .5f, a = ((X[1] - px) * (Y[2] - py) - (X[2] - px) * (Y[1] - py)) * iA, b = ((X[2] - px) * (Y[0] - py) - (X[0] - px) * (Y[2] - py)) * iA, g = 1.f - a - b; if (a < -1e-5f || b < -1e-5f || g < -1e-5f) continue; float z = a * Z[0] + b * Z[1] + g * Z[2]; long i = (long)y * w + x; if (z > depth[i]) { depth[i] = z; who[i] = part[t]; } }
    } }
}
