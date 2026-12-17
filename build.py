"""Builds the two world pages from src/.

port-lumen.html : Port Lumen (world parts, travel.js, and the shared systems in src/sys/)
eko-city.html   : Eko City  (shared engine parts, Eko City world parts in src/eko/, its own start-up)

Both pages share the same engine parts; each runs only its own world's build sequence.
check.js / check-eko.js hold the main script of each page for `node --check`.
"""
import os, re

root = os.path.dirname(os.path.abspath(__file__))
d = os.path.join(root, 'src') + '/'
read = lambda f: open(d + f).read()

p1 = read('p1.html'); head = p1.rstrip()[:-len('<script>')]
SYS = ['sys/s1_vehicles.js', 'sys/s2_police.js', 'sys/s3_people.js', 'sys/s4_gps.js', 'sys/s5_xmas.js']
ENGINE = ['p2.js','p3.js','p4.js','p5.js','p6a.js','p7.js','p8.js','p9.js','p10.js','p11.js','p12.js','p13.js','p14.js','p15.js','p16.js','p17.js','p18_rides.js','p19_animals.js','travel.js']

def write(name, s, check):
    open(os.path.join(root, name), 'w').write(s)
    m = re.findall(r'<script>\n(\(async function.*?)</script>', s, re.S)
    open(os.path.join(root, check), 'w').write(m[0])

# ---- Port Lumen ----
pl = ''.join([head, read('assets.html'), read('carassets.html'), read('rideassets.html'), read('propassets.html'), read('animalassets.html'), '<script>\n'] + [read(f) for f in ENGINE] + [read(f) for f in SYS] + [read('p6b.js')])
write('port-lumen.html', pl, 'check.js')

# ---- Eko City ----
def sub(s, a, b):
    assert s.count(a) == 1, 'build: expected exactly one ' + repr(a[:60])
    return s.replace(a, b)
eh = re.sub(r'<meta name="claude:search"[^>]*>\n', '', head)
eh = sub(eh, '<title>Port Lumen – open city drive</title>', '<title>Eko City – Port Lumen</title>\n<meta name="claude:search" content="Eko City is a Lagos-inspired second world for the Port Lumen open-world game: a lagoon city of mainland districts, an island business quarter and long bridges, explored on foot or by car in the browser.">\n<script>window.PL_WORLD=\'eko\';</script>')
eh = sub(eh, '<h1>Port Lumen</h1><p id="loadTxt">Building the city…</p>', '<h1>Eko City</h1><p id="loadTxt">Landing in Eko…</p>')
# Eko City's map is far larger than Port Lumen's: widen the layout limits the shared code clamps to
p2 = sub(read('p2.js'), 'const L=(N+0.5)*P+ROAD/2;', 'const L=1250;')
p2 = sub(p2, 'const SHORE=L+46;', 'const SHORE=1e5;')
eko = ''.join([eh, read('assets.html'), read('carassets.html'), read('rideassets.html'), read('propassets.html'), read('animalassets.html'), read('folkassets.html'), '<script>\n', p2] + [read(f) for f in ENGINE[1:]] + [read('eko/' + f) for f in ['e1_world.js', 'e2_build.js', 'e2b_look.js', 'e2c_streets.js', 'e4_transport.js']] + [read(f) for f in SYS] + [read('eko/e5_life.js'), read('eko/e6_play.js'), read('eko/e7_conductor.js'), read('eko/e8_workshops.js'), read('eko/e3_boot.js')])
write('eko-city.html', eko, 'check-eko.js')
print('built port-lumen.html (%d KB) and eko-city.html (%d KB)' % (len(pl.encode()) // 1024, len(eko.encode()) // 1024))
