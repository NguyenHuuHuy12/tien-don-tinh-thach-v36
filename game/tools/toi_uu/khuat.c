/* Dò tam giác luôn bị che: vẽ mô hình ở mọi khung hoạt ảnh, từ nhiều hướng, đánh dấu tam giác nào từng hiện ra ít nhất một điểm ảnh.
   gcc -O3 -march=native -ffast-math khuat.c -o khuat -lm
   khuat <tiền tố tệp> <số góc n> <số khớp> <số khung> <cỡ ảnh> <số góc nhìn> <kiểu: 0 mọi hướng, 1 quanh góc camera của game, 2 mọi hướng từ trên xuống> <pivot x> <pivot y> <pivot z> <cờ khớp ngắm: 0101…>
   Đọc <tiền tố>.pos .j .mat, ghi <tiền tố>.thay (mỗi tam giác một byte: số góc nhìn thấy nó, tối đa 255). In: tổng, số thấy được. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <float.h>
static void *doc(const char *t, const char *d, size_t sz) { char p[512]; snprintf(p, 512, "%s.%s", t, d); FILE *f = fopen(p, "rb"); void *b = malloc(sz); if (!f || fread(b, 1, sz, f) != sz) { fprintf(stderr, "lỗi đọc %s\n", p); exit(1); } fclose(f); return b; }
static unsigned long long S = 88172645463325252ULL;
static double rnd(void) { S ^= S << 13; S ^= S >> 7; S ^= S << 17; return (S >> 11) * (1.0 / 9007199254740992.0); }
int main(int c, char **a) {
  const char *t = a[1]; int n = atoi(a[2]), nj = atoi(a[3]), fr = atoi(a[4]), R = atoi(a[5]), V = atoi(a[6]), kieu = atoi(a[7]); float pv[3] = {atof(a[8]), atof(a[9]), atof(a[10])}; const char *aim = a[11];
  float *P = doc(t, "pos", n * 12), *M = doc(t, "mat", (size_t)fr * nj * 64); unsigned short *J = doc(t, "j", n * 2); int nt = n / 3, coAim = strchr(aim, '1') != 0;
  float *X = malloc(n * 4), *Y = malloc(n * 4), *Z = malloc(n * 4), *D = malloc((size_t)R * R * 4); int *I = malloc((size_t)R * R * 4); unsigned char *see = calloc(nt, 1), *seen = malloc(nt);
  int *ord = malloc(fr * sizeof(int)); for (int i = 0; i < fr; i++) ord[i] = i; for (int i = fr - 1; i > 0; i--) { int k = rnd() * (i + 1), q = ord[i]; ord[i] = ord[k]; ord[k] = q; }
  for (int v = 0; v < V; v++) {
    const float *F = M + (size_t)ord[v % fr] * nj * 16; float yaw = rnd() * 6.2831853f, ao = coAim && rnd() < 0.6 ? (rnd() * 2 - 1) * 3.14159265f : 0;
    float pit = kieu == 1 ? (50 + (rnd() * 2 - 1) * 22) * 0.0174532925f : kieu == 2 ? asin(rnd()) : asin(rnd() * 2 - 1), sp = sinf(pit), cp = cosf(pit), sy = sinf(yaw), cy = cosf(yaw), sa = sinf(ao), ca = cosf(ao);
    float x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (int i = 0; i < n; i++) {
      const float *m = F + J[i] * 16, *p = P + i * 3; float x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], z = m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14];
      if (ao != 0 && aim[J[i]] == '1') { float dx = x - pv[0], dz = z - pv[2]; x = pv[0] + dx * ca + dz * sa; z = pv[2] - dx * sa + dz * ca; }
      float xr = x * cy + z * sy, zr = -x * sy + z * cy; X[i] = xr; Y[i] = y * cp - zr * sp; Z[i] = -(y * sp + zr * cp);          /* Z nhỏ = gần camera */
    }
    /* khung bao bỏ qua phần tử suy biến (khớp thu nhỏ về 0) vẫn đúng vì chỉ dùng để chọn tỷ lệ */
    for (int i = 0; i < n; i++) { if (X[i] < x0) x0 = X[i]; if (X[i] > x1) x1 = X[i]; if (Y[i] < y0) y0 = Y[i]; if (Y[i] > y1) y1 = Y[i]; }
    float w = fmaxf(x1 - x0, y1 - y0) * 1.01f + 1e-6f, k = R / w, ox = x0 - rnd() / k, oy = y0 - rnd() / k; for (int i = 0; i < n; i++) { X[i] = (X[i] - ox) * k; Y[i] = (Y[i] - oy) * k; }
    for (size_t i = 0; i < (size_t)R * R; i++) { D[i] = FLT_MAX; } memset(I, 255, (size_t)R * R * 4);
    for (int q = 0; q < nt; q++) {
      int i = q * 3; float ax = X[i], ay = Y[i], bx = X[i + 1], by = Y[i + 1], cx = X[i + 2], cy_ = Y[i + 2], ar = (bx - ax) * (cy_ - ay) - (by - ay) * (cx - ax); if (fabsf(ar) < 1e-9f) continue;
      float inv = 1 / ar; int u0 = (int)ceilf(fminf(ax, fminf(bx, cx)) - 0.5f), u1 = (int)floorf(fmaxf(ax, fmaxf(bx, cx)) - 0.5f), v0 = (int)ceilf(fminf(ay, fminf(by, cy_)) - 0.5f), v1 = (int)floorf(fmaxf(ay, fmaxf(by, cy_)) - 0.5f);
      if (u0 < 0) u0 = 0; if (v0 < 0) v0 = 0; if (u1 >= R) u1 = R - 1; if (v1 >= R) v1 = R - 1;
      for (int y = v0; y <= v1; y++) { float py = y + 0.5f; for (int x = u0; x <= u1; x++) { float px = x + 0.5f, w1 = ((px - ax) * (cy_ - ay) - (py - ay) * (cx - ax)) * inv, w2 = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) * inv; if (w1 < -1e-5f || w2 < -1e-5f || w1 + w2 > 1.00001f) continue;
          float z = Z[i] + (Z[i + 1] - Z[i]) * w1 + (Z[i + 2] - Z[i]) * w2; size_t o = (size_t)y * R + x; if (z < D[o]) { D[o] = z; I[o] = q; } } }
    }
    memset(seen, 0, nt); for (size_t i = 0; i < (size_t)R * R; i++) if (I[i] >= 0) seen[I[i]] = 1; for (int q = 0; q < nt; q++) if (seen[q] && see[q] < 255) see[q]++;
  }
  int k = 0; for (int q = 0; q < nt; q++) k += see[q] > 0; char p[512]; snprintf(p, 512, "%s.thay", t); FILE *f = fopen(p, "wb"); fwrite(see, 1, nt, f); fclose(f); printf("%d %d\n", nt, k); return 0;
}
