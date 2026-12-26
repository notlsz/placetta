"""A real sky with its sun taken out: photo.py puts its own sun where the hour wants it, and two suns throw two shadows.
   python3 sky.py <in.hdr> <out.hdr>"""
import sys, cv2, numpy as np
i = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED); l = i @ np.array([.11, .59, .3], np.float32); m = float(np.percentile(l, 99.2)); cv2.imwrite(sys.argv[2], (i * np.minimum(1, m / np.maximum(l, 1e-6))[..., None]).astype(np.float32))
