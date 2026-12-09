"""Sanitizes a capture: names, messages, links and addresses are replaced with placeholders.
Usage: python3 tools/sanitize.py <capture.json> <TeamSpeak>/html/client_ui [--out work]
Writes <out>/capture.san.json and <out>/map.json (original -> placeholder map, NEVER publish it).
Text that is part of the client's German interface (locales/de.json and the ALLOW list below) is kept."""
import json,re,html,hashlib,collections,sys,os,argparse
ap=argparse.ArgumentParser();ap.add_argument('capture');ap.add_argument('client_ui');ap.add_argument('--out',default='work')
A=ap.parse_args();os.makedirs(A.out,exist_ok=True)
d=json.load(open(A.capture,encoding='utf-8'))
de=json.load(open(os.path.join(A.client_ui,'locales','de.json'),encoding='utf-8'))
ui=set();tpl=[]
def walk(o):
    if isinstance(o,dict): [walk(v) for v in o.values()]; [walk(k) for k in o.keys()]
    elif isinstance(o,list): [walk(v) for v in o]
    elif isinstance(o,str):
        s=o.strip(); ui.add(s)
        if '{' in s and len(s)<200 and len(re.findall(r'[A-Za-zÄÖÜäöüß]',re.sub(r'\{[^}]*\}','',s)))>=8:
            p=re.escape(s); p=re.sub(r'\\\{[^}]*\\\}','.{1,40}',p)
            try: tpl.append(re.compile('^'+p+'$',re.S))
            except: pass
walk(de)
# also keep pieces of UI strings split by markup (e.g. "Owner:")
parts=set()
for s in ui:
    for p in re.split(r'\{[^}]*\}|<[^>]+>|\n',s):
        p=p.strip()
        if len(p)>=2: parts.add(p)
EXTRA={'Frequently Used','Smileys & People','Animals & Nature','Food & Drink','Activities','Travel & Places','Objects','Symbols','Flags','GIF','Custom','Opus Voice','Opus Music','TeamSpeak','Dark','Light','Deutsch','English','Klein','Mittel','Groß'}
LET=re.compile(r'[A-Za-zÄÖÜäöüß]')
WD=re.compile(r'^(\d{1,2}:\d{2}( - (Mo|Di|Mi|Do|Fr|Sa|So)\.)?|\d{1,2}:\d{2} - \d{2}\.\d{2}\.\d{4}|(Mo|Di|Mi|Do|Fr|Sa|So)\.)$')
WORDS="lorem ipsum dolor sit amet consetetur sadipscing elitr sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat voluptua at vero eos accusam justo duo dolores ea rebum stet clita kasd gubergren".split()
mp={};kept=collections.Counter();repl=collections.Counter()
def fake(t):
    if t in mp: return mp[t]
    m=re.match(r'^([^A-Za-zÄÖÜäöüß0-9]*)(.*?)([^A-Za-zÄÖÜäöüß0-9]*)$',t,re.S)
    pre,core,post=m.groups()
    if re.match(r'^(https?://|www\.)',core): r='https://example.com/beispiel'
    else:
        h=int(hashlib.md5(core.encode()).hexdigest(),16);out=[];i=h
        while len(' '.join(out))<max(3,len(core)-2):
            out.append(WORDS[i%len(WORDS)]);i//=7
            if i<10:i=h+len(out)*131
        r=' '.join(out)
        if len(r)>len(core)+6:r=r[:max(3,len(core))].rstrip()
        r=r[0].upper()+r[1:]
    mp[t]=pre+r+post;return mp[t]
ALLOW=set('''Gruppenchats|Rechte|Owner:|Benutzer:|Qualität:|Codec:|Typ:|Flaggen:|Angeheftete Nachrichten|Version:|Build-Nummer:|Build-Datum:|Chromium-Version:|Update|TeamSpeak ist auf dem neuesten Stand.|Erstellposition:|Communities|System Benachrichtigungen|Benutzername:|Passwort:|E-Mail:|Keine Apps registriert.|Limited|Enhanced|Settings|Connections|Messaging|Channel Switching|Stream Events|Stream Started|Stream Stopped|Calls|Incoming call|Outgoing call|Recording|Recording started|Recording stopped|Recording paused|Recording resumed|Warnings|An error occurred|Errors while whispering|Whisper when muted or no Talk Power|Español|Español (México)|Français|Polski|Português (Brasil)|Enter text…|List is empty.|Nachrichten senden|AV1|H264|VP9|VP8|Internal (Software)|Spawn Progress Notification|Buttons|plain|warning|filled|filled-warning|outlined|hero-no-pulse|tinted|gray|inaktiv|Identitäten|Kbps|kbps|FPS|P2P|Server|Mbps|Anwendungen|Bildschirme|Kameras|Channels|Channels:|Clients|Normal|Push to Talk|Voice|Ändere den Status zu Abwesend|Server Admin|Guest|Channel Admin|Operator|Admin|ServerQuery Guest|New Whisperlist|6.0.0-beta5.2|6.0.0-beta14 • Linux|0dB|-14dB|-29dB|7 / Unbegrenzt|TeamSpeak Systems GmbH|16 Tage|vor einem Jahr|Cisco H264 Decoder (Software)|Cisco H264 Encoder (Software)|NVIDIA NVENC H.264 encoder|Nvidia CUVID AV1 decoder|Nvidia CUVID H264 decoder|Compact mode sure reminds me of IRC|I like cookies|Or maybe some formatted text...|It really does!|I also like code|cookies rule|setting bold works|sponsored by Bill Gates|Tim|Andrea|Palpatine|TimSpeak|code|const|modify|every|all|fn|arr|Boolean|Website'''.split('|'))
ONLYMAP=[False]
def okText(t):
    if ONLYMAP[0] and t not in mp: return True
    if not LET.search(t): return True
    if re.match(r'^[0-9A-F]{4,6}(-[0-9A-F]{4,6})*$',t): return True
    if t in ALLOW or t.startswith(('You ','Your ','Someone ','• ')): return True
    if t.rstrip(':') in ui: return True
    if t in ui or t in parts or t in EXTRA or WD.match(t): return True
    if len(t)>2 and any(p.match(t) for p in tpl): return True
    return False
EXT={}
IPR=re.compile(r'\b(\d{1,3}\.){3}\d{1,3}\b')
def stext(raw):
    t=html.unescape(raw);s=t.strip()
    if not s: return raw
    if IPR.search(s): return html.escape(IPR.sub('192.0.2.10',t),quote=False)
    if okText(s): kept[s]+=1;return raw
    repl[s]+=1
    return raw.replace(raw.strip(),html.escape(fake(s),quote=False)) if raw.strip()==html.escape(html.unescape(raw.strip()),quote=False) else html.escape(t.replace(s,fake(s)),quote=False)
def sattr(m):
    a,v=m.group(1),m.group(2)
    if a=='href': return f' href="#"'
    if a=='id' and v.startswith('extension_'):
        return f' id="extension_com.example.theme{chr(97+EXT.setdefault(v,len(EXT))%26)}"'
    if a=='id' and re.match(r'^[a-z]+(\.[a-z0-9]+){2,}_',v):
        return f' id="com.example.theme{chr(97+EXT.setdefault("x"+v,len(EXT))%26)}_custom"'
    if a in('title','alt','placeholder','aria-label','value','data-title','data-tooltip','data-original-title','download','label'):
        s=html.unescape(v).strip()
        if s and not okText(s): return f' {a}="{html.escape(fake(s))}"'
    if a=='src' : return ''
    return m.group(0)
def san(h):
    out=[];pos=0
    for m in re.finditer(r'<style[\s\S]*?</style>|<[^>]+>',h):
        out.append(stext(h[pos:m.start()]) if m.start()>pos else '')
        tag=m.group(0)
        if not tag.startswith('<style'): tag=re.sub(r'\s([\w:-]+)="([^"]*)"',sattr,tag)
        out.append(tag);pos=m.end()
    out.append(stext(h[pos:]))
    return ''.join(out)
res=[]
for v in d['views']:
    v=dict(v)
    ONLYMAP[0]=v['hash']=='#/showroom'
    v['html']=san(v['html'])
    v.pop('hash',None);res.append(v)
json.dump({'views':res,'svgs':d['svgs'],'styles':d['styles']},open(os.path.join(A.out,'capture.san.json'),'w'))
print('replaced',len(repl))
json.dump(mp,open(os.path.join(A.out,'map.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0)
