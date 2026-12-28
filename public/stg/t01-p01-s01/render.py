import json, math, pathlib, sys, subprocess, wave, io, html, itertools
import numpy as np
from xml.etree.ElementTree import Element, SubElement, indent, tostring, parse
root=pathlib.Path(__file__).resolve().parent
book=json.loads((root/"study-scorebook.json").read_text())
T=[0,64,59,55,50,45,40]
P=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","B♭","B"]
def name(m):return P[m%12]+str(m//12-1)
def absolute(e):return 4*(e["bar"]-1)+(e["beat"]-1)
def end(e):return absolute(e)+e["dur"]
def esc(s):return html.escape(str(s),quote=True)
def validate(s):
    assert s["tempo"]==60 and s["meter"]=="4/4"
    for p in s["parts"]:
        by=sorted(p["events"],key=lambda e:(absolute(e),e["string"]))
        assert all(1<=e["string"]<=6 and 0<=e["fret"]<=4 and e["midi"]==T[e["string"]]+e["fret"] and e["dur"]>0 and round(absolute(e)*2)==absolute(e)*2 and round(e["dur"]*2)==e["dur"]*2 and 0<=absolute(e)<end(e)<=s["bars"]*4 for e in by)
        for i,e in enumerate(by):
            for f in by[i+1:]:
                if f["string"]==e["string"] and absolute(f)<end(e):raise ValueError(("same string overlap",s["id"],e,f))
        groups=list((k,list(v)) for k,v in itertools.groupby(by,key=absolute))
        for i,(at,g) in enumerate(groups):
            assert len({e["dur"] for e in g})==1
            if i+1<len(groups):assert end(g[0])<=groups[i+1][0],(s["id"],g)
    # The model source parts are intended as separate takes/live; do not claim simultaneous hand feasibility.
def token(parent,tag,txt=None,attrib=None):
    r=SubElement(parent,tag,attrib or {})
    if txt is not None:r.text=str(txt)
    return r
def duration_type(ticks):
    return {1:("eighth",False),2:("quarter",False),3:("quarter",True),4:("half",False),6:("half",True),8:("whole",False)}[ticks]
def split_len(n):
    for k in [8,6,4,3,2,1]:
        if n>=k:return k
    raise ValueError(n)
def write_xml(s):
    sc=Element("score-partwise",{"version":"4.0"})
    token(token(sc,"work"),"work-title",s["title"])
    i=token(sc,"identification");token(i,"creator","AMF / STG original instructional study",{"type":"composer"})
    pl=token(sc,"part-list")
    for j,p in enumerate(s["parts"]):
        sp=token(pl,"score-part",attrib={"id":f"P{j+1}"});token(sp,"part-name",p["name"])
        si=token(sp,"score-instrument",attrib={"id":f"P{j+1}-I1"});token(si,"instrument-name","Guitar")
        mi=token(sp,"midi-instrument",attrib={"id":f"P{j+1}-I1"});token(mi,"midi-channel",j+1);token(mi,"midi-program","25")
    for j,p in enumerate(s["parts"]):
        pp=token(sc,"part",attrib={"id":f"P{j+1}"})
        ev=sorted(p["events"],key=lambda e:(absolute(e),e["string"]))
        groups={int(round(k*2)):list(v) for k,v in itertools.groupby(ev,key=absolute)}
        # Timeline grouped into simultaneous chords (same duration) or rests. Split at bars into ties.
        for bar in range(s["bars"]):
            measure=token(pp,"measure",attrib={"number":str(bar+1)})
            if bar==0:
                at=token(measure,"attributes");token(at,"divisions",2)
                key=token(at,"key");token(key,"fifths",1);token(key,"mode","minor")
                tm=token(at,"time");token(tm,"beats",4);token(tm,"beat-type",4)
                # Concert/sounding pitch in notation, not octave-transposing guitar treble.
                clef=token(at,"clef");token(clef,"sign","F" if min(e["midi"] for e in ev)<55 else "G");token(clef,"line",4 if min(e["midi"] for e in ev)<55 else 2)
                dr=token(measure,"direction",attrib={"placement":"above"});dt=token(dr,"direction-type");met=token(dt,"metronome");token(met,"beat-unit","quarter");token(met,"per-minute",60);token(dr,"sound",attrib={"tempo":"60"})
            start=bar*8;finish=start+8;cursor=start
            while cursor<finish:
                active=next(((k,g) for k,g in groups.items() if k<=cursor<k+round(g[0]["dur"]*2)),None)
                if active:
                    k,g=active;target=min(finish,k+round(g[0]["dur"]*2));d=split_len(target-cursor)
                    for ci,e in enumerate(g):
                        n=token(measure,"note")
                        if ci:token(n,"chord")
                        m=e["midi"];pname=P[m%12];pitch=token(n,"pitch");token(pitch,"step",pname[0])
                        if "♯" in pname:token(pitch,"alter",1)
                        if "♭" in pname:token(pitch,"alter",-1)
                        token(pitch,"octave",m//12-1);token(n,"duration",d)
                        tie_stop=cursor>k;tie_start=cursor+d<k+round(e["dur"]*2)
                        if tie_stop:token(n,"tie",attrib={"type":"stop"})
                        if tie_start:token(n,"tie",attrib={"type":"start"})
                        token(n,"voice",1);typ,dot=duration_type(d);token(n,"type",typ)
                        if dot:token(n,"dot")
                        no=token(n,"notations")
                        if tie_stop:token(no,"tied",attrib={"type":"stop"})
                        if tie_start:token(no,"tied",attrib={"type":"start"})
                        te=token(no,"technical");token(te,"string",e["string"]);token(te,"fret",e["fret"])
                    cursor+=d
                else:
                    target=min([finish]+[k for k in groups if cursor<k<finish]);d=split_len(target-cursor)
                    n=token(measure,"note");token(n,"rest");token(n,"duration",d);token(n,"voice",1);typ,dot=duration_type(d);token(n,"type",typ)
                    if dot:token(n,"dot")
                    cursor+=d
    indent(sc)
    (root/(s["id"]+".musicxml")).write_bytes(b'<?xml version="1.0" encoding="UTF-8"?>\n'+tostring(sc,encoding="utf-8"))
    # Check divisions/measure counts and note attacks against source timeline including chords/ties.
    actual=[]
    for part in parse(root/(s["id"]+".musicxml")).getroot().findall("part"):
        events=[];off=0;lastat=0
        for bar in part.findall("measure"):
            cur=0
            for n in bar.findall("note"):
                chord=n.find("chord") is not None
                at=lastat if chord else off+cur
                if not chord:lastat=at;cur+=int(n.findtext("duration"))
                if n.find("pitch") is not None and not any(t.attrib["type"]=="stop" for t in n.findall("tie")):
                    p=n.find("pitch");m=(int(p.findtext("octave"))+1)*12+{"C":0,"D":2,"E":4,"F":5,"G":7,"A":9,"B":11}[p.findtext("step")]+int(p.findtext("alter","0"))
                    events.append((at,m,int(n.findtext("notations/technical/string")),int(n.findtext("notations/technical/fret"))))
            assert cur==8,(s["id"],"measure ticks",cur)
            off+=8
        actual.append(events)
    for p,a in zip(s["parts"],actual):
        expected=sorted((int(absolute(e)*2),e["midi"],e["string"],e["fret"]) for e in p["events"])
        assert sorted(a)==expected,(s["id"],a,expected)
def write_svg(s):
    # Original vector teaching tab/time grid, not conventional staff. Two bars per system; each lane is one score part.
    W=1000;L=161;R=30;bw=(W-L-R)/2;slot=bw/8;part_h=117;system_h=48+len(s["parts"])*part_h+16
    nsys=math.ceil(s["bars"]/2);H=100+nsys*system_h+35
    out=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">',f'<title id="title">{esc(s["title"])}</title>',f'<desc id="desc">Original guitar tablature and aligned duration grid. 4/4 at 60. Each count cell is an eighth. Filled label is attack, colored bar length is hold, blank is rest. Parts are separately playable.</desc>','<rect width="100%" height="100%" fill="#faf9f6"/>','<style>text{font-family:Arial,sans-serif;fill:#23303d}.small{font-size:12px}.count{font-size:13px;fill:#506075}.axis{stroke:#aeb8bf;stroke-width:1}.beat{stroke:#ced7dd;stroke-width:1}.sub{stroke:#dfe4e6;stroke-width:0.7;stroke-dasharray:2 4}.bar{stroke:#708399;stroke-width:1.8}.hold{opacity:.88}</style>']
    def tx(x,y,t,styles=""):out.append(f'<text x="{x:.2f}" y="{y:.2f}" {styles}>{esc(t)}</text>')
    def ln(x1,y1,x2,y2,cl):out.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" class="{cl}"/>')
    tx(24,30,s["title"],'font-size="21" font-weight="bold"');tx(24,54,"4/4 • ♩ = 60 • sounding pitch at each attack • guitar tab, not a staff", 'font-size="14"')
    tx(24,76,"Each half-beat column = 0.5 s; colored length shows intended sustain; empty space = rest.",'class="small"')
    for sy in range(nsys):
        y=95+sy*system_h
        first=sy*2
        available=min(2,s["bars"]-first)
        width=available*bw
        for pindex,p in enumerate(s["parts"]):
            col="#347d76" if pindex==0 and len(s["parts"])>1 else "#467aa8"
            yy=y+25+pindex*part_h
            tx(18,yy+11,{"Recorded reference or manually repeated":"Fixed reference","Live alternative A then B":"Live A then B"}.get(p["name"],p["name"]),'font-size="12" font-weight="bold"')
            for strg in range(1,7):
                ly=yy+22+(strg-1)*11
                tx(111,ly+4,[None,"e 1","B 2","G 3","D 4","A 5","E 6"][strg],'class="small"')
                ln(L,ly,L+width,ly,"axis")
            for k in range(available*8+1):
                xx=L+k*slot
                ln(xx,yy+18,xx,yy+107,"bar" if k%8==0 else "beat" if k%2==0 else "sub")
                if pindex==0 and k<available*8:
                    tx(xx+slot*.5,y+17,str(k//2%4+1) if k%2==0 else "&",'class="count" text-anchor="middle"')
                    if k%8==0:tx(xx+slot*.5,y-1,"Bar "+str(first+k//8+1),'class="small" text-anchor="middle" font-weight="bold"')
            seg_a=first*4;seg_b=(first+available)*4
            for e in p["events"]:
                a=absolute(e);b=end(e)
                if a>=seg_b or b<=seg_a:continue
                x1=L+(max(a,seg_a)-seg_a)*slot*2;x2=L+(min(b,seg_b)-seg_a)*slot*2
                ly=yy+22+(e["string"]-1)*11
                txa=max(x1+1,L+1)
                out.append(f'<rect x="{x1+1:.2f}" y="{ly-4:.2f}" width="{max(1,x2-x1-2):.2f}" height="8" rx="3" fill="{col}" class="hold"/>')
                if a>=seg_a:
                    # tab number at actual onset on string line; label sounding pitch in an aligned duration band separately below.
                    out.append(f'<rect x="{x1+1:.2f}" y="{ly-7:.2f}" width="17" height="14" rx="2" fill="white" stroke="{col}"/>')
                    tx(x1+9.5,ly+4,e["fret"],'font-size="10" font-weight="bold" text-anchor="middle"')
                else:tx(x1+3,ly+3,"↔",'font-size="10" fill="#ffffff"')
            groups={}
            for e in p["events"]:
                a=absolute(e)
                if seg_a<=a<seg_b:groups.setdefault(a,[]).append(e)
            for a,g in groups.items():
                x=L+(a-seg_a)*slot*2+1
                names="/".join(name(e["midi"]) for e in sorted(g,key=lambda e:e["midi"]))
                dur=g[0]["dur"];label=names+" · "+str(dur)+"q"
                # Put multi-note labels on two lines through stagger if dense; length is additionally shown on TAB.
                tx(x,yy+102,label,'font-size="9"')
        out.append(f'<line x1="18" y1="{y+system_h-4}" x2="{W-18}" y2="{y+system_h-4}" stroke="#dadeda"/>')
    tx(24,H-9,"Original STG study • q = quarter-beat duration • tied continuation shown ↔ • guitar comfort and device behavior untested.",'class="small"')
    out.append("</svg>");(root/(s["id"]+".svg")).write_text("\n".join(out))
def write_audio(s,parts,suffix=""):
    # Deterministic illustrative plucked-note synthesizer following original score, not guitar recording.
    sr=22050;frames=int((s["bars"]*4+.18)*sr);mix=np.zeros(frames,dtype=np.float64)
    for j,p in enumerate(parts):
        for e in p["events"]:
            start=int(absolute(e)*sr);n=int(e["dur"]*sr);t=np.arange(n)/sr;f=440*2**((e["midi"]-69)/12)
            env=np.minimum(t/.008,1)*np.exp(-t*1.8)*np.minimum((e["dur"]-t)/.022,1)
            wavelet=sum((1/h**1.35)*np.sin(2*np.pi*f*h*t+0.16*h*np.exp(-t*16))*np.exp(-t*h*.65) for h in range(1,7) if h*f<sr*.47)
            mix[start:start+n]+=(e["vel"]/127)*(.38 if len(parts)>1 else .48)*env*wavelet
    peak=np.max(np.abs(mix));mix=mix*min(1,.82/max(.001,peak))
    pcm=(mix*32767).astype("<i2").tobytes()
    out=root/(s["id"]+suffix+".mp3")
    ff=subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","s16le","-ar",str(sr),"-ac","1","-i","pipe:0","-codec:a","libmp3lame","-b:a","64k",str(out)],input=pcm,check=True,capture_output=True)
    assert out.stat().st_size>2000
    return {"file":out.name,"study":s["id"],"parts":[p["name"] for p in parts],"duration_seconds_ideal_grid":s["bars"]*4}
manifest=[]
for s in book["scores"]:
    validate(s);write_xml(s);write_svg(s);manifest.append(write_audio(s,s["parts"]))
    if len(s["parts"])>1:
        for i,p in enumerate(s["parts"]):manifest.append(write_audio(s,[p],"-part-"+str(i+1)))
(root/"audio-manifest.json").write_text(json.dumps({"description":"Deterministic illustrative plucked-note rendering of the original score data. Not actual AL/guitar performance. Reference timing and same written velocities; playback may differ from real guitar; no recorded model or copied music.", "files":manifest},indent=2))
print("Validated",len(book["scores"]),"scores; XML onset and string/fret round-trip matched. Rendered",len(manifest),"MP3s.")
