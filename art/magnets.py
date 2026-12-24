import sys; sys.path.insert(0, '/home/claude/art')
from food import *
from dump import dumpling
S = int(sys.argv[1]) if len(sys.argv) > 1 else 24; PX = int(sys.argv[2]) if len(sys.argv) > 2 else 220
for name, fn, tilt in (('egg', egg, 0), ('lime', lime, .15), ('chili', chili, 0), ('dumpling', dumpling, 0)):
    reset(PX, PX, S); studio(); catcher(.16); camera(width=3.9, dist=18); e = empty(rot=(0, tilt, 0)); fn(e); shoot(f'/home/claude/art/out/{name}.png')
