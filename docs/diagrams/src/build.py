#!/usr/bin/env python3
"""Builds the kit's diagrams as self-contained HTML (diagram-design default style).
Run: python3 docs/diagrams/src/build.py   then export PNGs with the diagram-design export script."""
import html, pathlib
OUT = pathlib.Path(__file__).parent
PAPER, PAPER2, INK, MUTED, SOFT, ACC, LINK = '#f5f5f5', '#ececec', '#2d3142', '#4f5d75', '#5a6580', '#bf4520', '#2e5aa8'
ACC_T = 'rgba(191,69,32,0.08)'
E = html.escape

def page(slug, eyebrow, title, desc, w, h, body):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{E(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:'Geist',system-ui,sans-serif;background:{PAPER};color:{INK};min-height:100vh;display:flex;align-items:center;justify-content:center;padding:3rem 2rem}}
.frame{{max-width:1200px;width:100%}}.diagram-container{{width:100%;overflow-x:auto}}
.eyebrow{{font-family:'Geist Mono',monospace;font-size:.66rem;font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:{MUTED};margin-bottom:.5rem}}
h1{{font-family:'Instrument Serif',serif;font-size:clamp(1.5rem,2.4vw + .75rem,2rem);font-weight:400;letter-spacing:-.02em;line-height:1.15;margin-bottom:1.5rem}}
svg{{width:100%;min-width:{w}px;display:block}}
@media print{{.diagram-container{{overflow-x:visible}}svg{{min-width:0}}}}
</style></head><body><div class="frame">
<p class="eyebrow">{E(eyebrow)}</p><h1>{E(title)}</h1>
<div class="diagram-container">
<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="{slug}-title {slug}-desc">
<title id="{slug}-title">{E(title)}</title>
<desc id="{slug}-desc">{E(desc)}</desc>
<defs>
<marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{MUTED}"/></marker>
<marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{ACC}"/></marker>
<marker id="arrow-link" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{LINK}"/></marker>
</defs>
<rect width="100%" height="100%" fill="{PAPER}"/>
{body}
</svg></div></div></body></html>
'''

def box(x, y, w, h, name, sub='', tag='', kind='plain', sub2=''):
    fill, stroke = {'plain': (PAPER, INK), 'focal': (ACC_T, ACC), 'store': (PAPER2, MUTED), 'ext': (PAPER, LINK)}[kind]
    dash = ''
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{PAPER}"/>'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{fill}" stroke="{stroke}" stroke-width="1"{dash}/>'
    cx = x + w / 2
    if tag:
        tw = max(28, 6 * len(tag) + 10)
        s += f'<rect x="{x+8}" y="{y+6}" width="{tw}" height="13" rx="2" fill="transparent" stroke="{stroke}" stroke-opacity="0.4" stroke-width="0.8"/>'
        s += f'<text x="{x+8+tw/2}" y="{y+15.5}" fill="{stroke}" font-size="8" font-family="Geist Mono, monospace" text-anchor="middle" letter-spacing="0.08em">{E(tag)}</text>'
    lines = [l for l in [sub, sub2] if l]
    top = y + h / 2 + (6 if tag else 4) - 8 * len(lines)
    s += f'<text x="{cx}" y="{top}" fill="{INK}" font-size="14" font-weight="600" font-family="Geist, sans-serif" text-anchor="middle">{E(name)}</text>'
    for i, l in enumerate(lines):
        s += f'<text x="{cx}" y="{top + 18 + 15*i}" fill="{SOFT}" font-size="11" font-family="Geist Mono, monospace" text-anchor="middle">{E(l)}</text>'
    return s

def line(pts, kind='muted', dashed=False):
    color, mk = {'muted': (MUTED, 'arrow'), 'accent': (ACC, 'arrow-accent'), 'link': (LINK, 'arrow-link')}[kind]
    d = f'M {pts[0][0]} {pts[0][1]}'
    r = 8
    for i in range(1, len(pts) - 1):
        (x0, y0), (x1, y1), (x2, y2) = pts[i-1], pts[i], pts[i+1]
        dx0 = (x1 > x0) - (x1 < x0); dy0 = (y1 > y0) - (y1 < y0)
        dx1 = (x2 > x1) - (x2 < x1); dy1 = (y2 > y1) - (y2 < y1)
        d += f' L {x1 - dx0*r} {y1 - dy0*r} Q {x1} {y1} {x1 + dx1*r} {y1 + dy1*r}'
    d += f' L {pts[-1][0]} {pts[-1][1]}'
    da = ' stroke-dasharray="5,4"' if dashed else ''
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="1.2"{da} marker-end="url(#{mk})"/>'

def label(x, y, text, color=MUTED):
    w = 6.6 * len(text) + 12
    return (f'<rect x="{x - w/2}" y="{y - 9}" width="{w}" height="16" fill="{PAPER}"/>'
            f'<text x="{x}" y="{y+3}" fill="{color}" font-size="9.5" font-family="Geist Mono, monospace" text-anchor="middle" letter-spacing="0.06em">{E(text)}</text>')

def band(x, y, w, h, text):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="none" stroke="{MUTED}" stroke-opacity="0.5" stroke-dasharray="4,3"/>'
            f'<text x="{x+12}" y="{y+16}" fill="{SOFT}" font-size="10" font-family="Geist Mono, monospace" letter-spacing="0.1em">{E(text)}</text>')

def legend(y, items):
    s, x = '', 40
    for kind, text in items:
        fill, stroke = {'plain': (PAPER, INK), 'focal': (ACC_T, ACC), 'store': (PAPER2, MUTED), 'ext': (PAPER, LINK)}[kind]
        s += f'<rect x="{x}" y="{y}" width="16" height="12" rx="2" fill="{fill}" stroke="{stroke}"/>'
        s += f'<text x="{x+24}" y="{y+10}" fill="{SOFT}" font-size="11" font-family="Geist Mono, monospace">{E(text)}</text>'
        x += 40 + 7 * len(text)
    return s

def write(slug, *a):
    (OUT / f'{slug}.html').write_text(page(slug, *a))

# 1. Domains overview (layer stack, no arrows)
W, H = 960, 560
b = ''
b += band(40, 24, 700, 84, 'FOUNDATION: EVERY PART FOLLOWS IT')
b += box(56, 46, 668, 52, '1  Rules and preferences', 'style · labels · "done" first · layers of trust', kind='focal')
b += band(40, 124, 700, 84, 'KNOWLEDGE')
b += box(56, 146, 668, 52, '2  Memory and knowledge', 'Global Memory doc · second brain · project memory', kind='store')
b += band(40, 224, 700, 132, 'WORK: THE 8-STEP LIFECYCLE CALLS THESE')
b += box(56, 248, 160, 96, '3  Project', 'lifecycle', 'start → review')
b += box(228, 248, 160, 96, '4  Research', 'and decisions', 'sourced, asks first')
b += box(400, 248, 160, 96, '5  Design', 'and quality', 'blind critic, checks')
b += box(572, 248, 152, 96, '7  Business', 'and content', 'drafts only')
b += band(40, 372, 700, 108, 'TOOLS THAT BUILD AND GUARD')
b += box(56, 396, 328, 72, '6  Skill building', 'make, audit and find skills')
b += box(396, 396, 328, 72, '8  Claude Code add-ons', 'mods · agents · commands', kind='ext')
b += box(764, 24, 156, 456, '9  Tracking', 'and sync', sub2='inventory · drift')
b += legend(512, [('focal', 'foundation'), ('store', 'memory'), ('plain', 'work and tools'), ('ext', 'computer only')])
write('domains', 'Layer stack · supers-claude-setup', 'The 9 domains of the setup',
      'Nine domains in four layers: rules at the base of everything, memory, the work domains, and the tools, with tracking and sync beside all of them.', W, H, b)

# 2. Domain dependencies (what waits for what)
W, H = 960, 520
b = ''
# arrows first
b += line([(232, 92), (372, 92)], 'accent'); b += label(302, 80, 'FOLLOWS')
b += line([(152, 120), (152, 196)]); b += label(186, 158, 'SHAPES')
b += line([(232, 226), (372, 226)]); b += label(302, 214, 'FEEDS')
b += line([(588, 116), (668, 116), (668, 80), (740, 80)]); b += label(700, 66, 'CALLS')
b += line([(588, 156), (740, 156)])
b += line([(588, 196), (668, 196), (668, 232), (740, 232)])
b += line([(480, 384), (480, 260)]); b += label(512, 322, 'MAKES')
b += line([(72, 412), (40, 412), (40, 92), (72, 92)], dashed=True); b += label(40, 300, 'ENFORCES')
b += line([(840, 384), (840, 260)], dashed=True); b += label(874, 322, 'WATCHES')
# nodes
b += box(72, 64, 160, 56, 'Rules', 'domain 1', kind='focal')
b += box(72, 196, 160, 60, 'Memory', 'domain 2', kind='store')
b += box(372, 64, 216, 196, 'Project lifecycle', 'domain 3', '8 steps', kind='focal')
b += box(740, 52, 180, 56, 'Research', 'domain 4')
b += box(740, 128, 180, 56, 'Design and quality', 'domain 5')
b += box(740, 204, 180, 56, 'Business', 'domain 7')
b += box(72, 384, 160, 56, 'Code add-ons', 'domain 8', kind='ext')
b += box(372, 384, 216, 56, 'Skill building', 'domain 6')
b += box(740, 384, 180, 56, 'Tracking and sync', 'domain 9')
b += legend(476, [('focal', 'focal'), ('store', 'memory'), ('ext', 'computer only')])
write('domain-dependencies', 'Dependency graph · supers-claude-setup', 'What waits for what',
      'Rules shape memory and the lifecycle; the lifecycle calls research, design and business; skill building makes skills; Code add-ons enforce the rules; tracking watches the rest.', W, H, b)

# 3. Places
W, H = 960, 560
b = ''
xs = [40, 220, 400, 580, 760]; bw = 160
for i, x in enumerate(xs):
    b += line([(x + bw/2, 108), (x + bw/2, 212)], 'link')
b += label(120, 160, 'PREFS+SKILLS'); b += label(300, 160, 'PREFS+SKILLS'); b += label(480, 160, 'PREFS+SKILLS')
b += label(660, 160, 'SKILLS ONLY'); b += label(840, 160, 'SKILLS ONLY')
b += line([(460, 388), (460, 288)]); b += line([(620, 388), (620, 288)])
b += line([(716, 388), (716, 288)]); b += line([(860, 388), (860, 288)])
b += label(540, 338, '~/.claude')
b += label(780, 338, 'CLAUDE.md')
b += box(40, 40, 880, 68, 'Your Claude account', 'personal preferences · skills you uploaded · code execution on', kind='ext')
names = [('A  Normal chat', 'claude.ai'), ('B  Claude Project', '+ project files'), ('C  Cowork', 'desktop app'), ('D  Claude Code', 'on your computer'), ('E  Claude Code', 'in the cloud')]
for (n, s), x in zip(names, xs):
    b += box(x, 212, bw, 76, n, s, kind='focal' if n.startswith('D') else 'plain')
b += box(400, 388, 280, 68, '~/.claude on your computer', 'CLAUDE.md + kit rules · mods · agents', kind='store')
b += box(700, 388, 220, 68, "A repository's CLAUDE.md", 'read where the repo opens', kind='store')
b += box(40, 388, 340, 68, 'Global Memory doc', 'read by its link in every place')
b += legend(492, [('ext', 'account'), ('store', 'files'), ('focal', 'needs both')])
write('places', 'Architecture · supers-claude-setup', 'The Claude places and what each one reads',
      'The account gives preferences and skills to chats, projects and Cowork, but only skills to Claude Code, which reads its rules from ~/.claude or a repository CLAUDE.md.', W, H, b)

# 4. Sync
W, H = 960, 520
b = ''
b += line([(200, 96), (244, 96), (244, 196), (288, 196)])
b += line([(200, 296), (244, 296), (244, 236), (288, 236)])
b += line([(448, 196), (496, 196), (496, 88), (552, 88)]); b += label(500, 140, 'PASTE')
b += line([(448, 216), (552, 216)])
b += line([(448, 236), (496, 236), (496, 344), (552, 344)]); b += label(500, 290, 'UPLOAD')
b += line([(732, 216), (772, 216)])
b += line([(732, 344), (772, 344)], 'accent'); b += label(752, 328, 'AUTO')
b += line([(852, 244), (852, 316)])
b += box(40, 64, 160, 64, 'setup/rules.md', 'source of rules', kind='focal')
b += box(40, 264, 160, 64, 'kit.config.json', 'your links, facts', kind='store')
b += box(288, 176, 160, 80, 'personalize.js', 'builds dist/')
b += box(552, 56, 180, 64, 'claude.ai preferences', 'chats, projects', kind='ext')
b += box(552, 184, 180, 64, 'install-code-parts', 'dry run first')
b += box(552, 312, 180, 64, 'Claude account', 'skills', kind='ext')
b += box(772, 184, 160, 60, '~/.claude', 'kit rules + parts', kind='store')
b += box(772, 316, 160, 60, 'Claude Code', 'reads both')
b += legend(456, [('focal', 'source: change here'), ('store', 'files'), ('ext', 'Claude account')])
write('sync', 'Data flow · supers-claude-setup', 'Sync: one source, copied out',
      'Rules and your values go through personalize.js to claude.ai preferences by paste, to ~/.claude by the installer, and to your account by skill upload, which syncs to Claude Code by itself.', W, H, b)

# 5. Automations
W, H = 960, 560
b = ''
rows = [('Always on', 'rules in every chat'), ('On an event', 'standard check · asks first · review'), ('On a matching request', '42 skills'),
        ('Before a risky action', 'Trust Guard · Blast Radius hooks'), ('On a schedule', 'weekly check · monthly scout'), ('Each Code session', 'account skills sync in')]
for i in range(6):
    y = 40 + i * 76
    b += line([(560, y + 30), (712, y + 30)], 'accent' if i == 3 else 'muted')
for i, (n, s) in enumerate(rows):
    y = 40 + i * 76
    b += box(40, y, 520, 60, n, s, kind='ext' if i == 3 else 'plain')
b += box(712, 40, 208, 440, 'Your yes', 'before any risky step:', kind='focal', sub2='send · post · pay · install')
b += legend(512, [('focal', 'the gate'), ('ext', 'enforced in code')])
write('automations', 'Layer stack · supers-claude-setup', 'What starts each automated part',
      'Six kinds of automated parts, from always-on rules to scheduled routines, all of which stop at your yes before any risky step.', W, H, b)

# 6. Lifecycle loop
W, H = 960, 480
b = ''
xs = [40, 270, 500, 730]; bw = 190
for i in range(3):
    b += line([(xs[i] + bw, 92), (xs[i+1], 92)])
    b += line([(xs[3-i], 332), (xs[2-i] + bw, 332)])
b += line([(825, 124), (825, 300)])
b += line([(135, 300), (135, 124)], dashed=True); b += label(135, 212, 'NEXT PROJECT')
top = [('1  Start', 'project-starter'), ('2  Ask', 'interview-me'), ('3  Research', 'asks first'), ('4  Decide', 'council · product-lens')]
bot = [('8  Review', 'thread-review'), ('7  Check', 'blind critic'), ('6  Build', 'small steps + undo'), ('5  Design', 'diagrams · real bar')]
for (n, s), x in zip(top, xs): b += box(x, 60, bw, 64, n, s)
for (n, s), x in zip(bot, xs): b += box(x, 300, bw, 64, n, s)
b += box(330, 168, 300, 88, 'State note', 'goal · step · decisions · next', 'HUB', kind='focal', sub2='STATE.md or project memory')
b += legend(408, [('focal', 'updated at every step')])
write('lifecycle', 'Loop · supers-claude-setup', 'The 8-step project lifecycle',
      'Eight steps from Start to Review around one state note that every step updates; Review leads into the next project.', W, H, b)


# 7. Export: live setup to public repository
W, H = 960, 540
b = ''
b += line([(390, 124), (390, 200)]); b += label(390, 162, 'STARTS')
b += line([(220, 240), (300, 240)]); b += label(260, 224, 'CHANGES')
b += line([(390, 360), (390, 280)], dashed=True); b += label(390, 320, 'COMPARE')
b += line([(480, 240), (560, 240)]); b += label(520, 224, 'MERGED')
b += line([(640, 280), (640, 360)], 'accent'); b += label(640, 320, 'HELD')
b += line([(720, 240), (770, 240)]); b += label(745, 224, 'PASS')
b += line([(850, 280), (850, 360)], 'link'); b += label(850, 320, 'ON YOUR YES')
b += box(300, 56, 180, 68, 'What starts it', 'inventory row · weekly', sub2='or /kit-export')
b += box(40, 200, 180, 80, 'Your live setup', 'skills · rules · memory', sub2='doc · tools', kind='ext')
b += box(300, 200, 180, 80, 'export-diff.js', 'merge your change', sub2='onto the clean copy')
b += box(300, 360, 180, 68, 'Snapshots', 'private, last export', kind='store')
b += box(560, 200, 160, 80, 'Privacy scan', 'placeholders in,', sub2='private words out')
b += box(560, 360, 160, 68, 'Held drafts', 'Claude fixes by hand', kind='store')
b += box(770, 200, 160, 80, 'Push this?', 'Claude asks you', sub2='or a pull request', kind='focal')
b += box(770, 360, 160, 68, 'Public repository', 'on GitHub', kind='ext')
b += legend(476, [('ext', 'outside the kit'), ('store', 'private files'), ('focal', 'waits for you')])
write('export', 'Data flow · supers-claude-setup', 'How a change in your live setup reaches the public repository',
      'A trigger starts export-diff.js, which compares the live setup with private snapshots, merges each change onto the clean public copy, runs the privacy scan, holds anything unsafe, and asks you before it pushes.', W, H, b)

# 8. Preferences: four places
W, H = 960, 560
b = ''
b += line([(240, 120), (300, 120), (300, 80), (360, 80)]); b += label(270, 104, 'PASTE')
b += line([(240, 150), (300, 150), (300, 190), (360, 190)]); b += label(270, 166, 'INSTALL')
b += line([(240, 360), (300, 360), (300, 320), (360, 320)]); b += label(270, 344, 'PASTE')
b += line([(240, 390), (300, 390), (300, 430), (360, 430)]); b += label(270, 406, 'SAVE')
b += box(40, 95, 200, 80, 'setup/rules.md', 'your rules, one source', kind='focal')
b += box(40, 335, 200, 80, 'project-starter', 'skill: one project', sub2='at a time')
b += box(360, 40, 560, 80, 'Account preferences', 'claude.ai Settings > General', sub2='reaches: every chat, Claude Project and Cowork task', kind='ext')
b += box(360, 150, 560, 80, '~/.claude/CLAUDE.md', 'your notes + one import line', sub2='reaches: Claude Code on this computer', kind='store')
b += box(360, 280, 560, 80, 'Project instructions', 'a Claude Project > instructions', sub2='reaches: chats in that one project', kind='ext')
b += box(360, 390, 560, 80, "A repository's CLAUDE.md", 'CLAUDE.md in the project folder', sub2='reaches: Claude Code there, on your computer and in the cloud', kind='store')
b += legend(504, [('focal', 'source: change here'), ('ext', 'Claude account'), ('store', 'files')])
write('preferences', 'Architecture · supers-claude-setup', 'Where preferences live and what each place reaches',
      'Your rules go to account preferences by paste and to ~/.claude/CLAUDE.md by the installer; the project-starter skill gives the text for project instructions and for a repository CLAUDE.md.', W, H, b)
