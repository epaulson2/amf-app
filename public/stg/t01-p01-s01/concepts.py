from pathlib import Path
from html import escape
P=Path(__file__).resolve().parent
def make(fname,title,desc,height,body):
    text=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 {height}" role="img" aria-labelledby="label desc">
<title id="label">{escape(title)}</title><desc id="desc">{escape(desc)}</desc>
<rect width="900" height="{height}" rx="12" fill="#faf9f6"/>
<style>text{{font-family:Arial,sans-serif;fill:#213240}} .small{{font-size:14px;fill:#526575}} .label{{font-size:17px;font-weight:bold}} .body{{font-size:16px}} .title{{font-size:23px;font-weight:bold}}</style>
<text x="25" y="35" class="title">{escape(title)}</text>
{body}
</svg>'''
    (P/(fname+".svg")).write_text(text)
def tx(x,y,t,cl="body",anchor="start"):
    return f'<text x="{x}" y="{y}" class="{cl}" text-anchor="{anchor}">{escape(t)}</text>'
def rect(x,y,w,h,c,stroke="none"):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{c}" stroke="{stroke}"/>'
def line(x1,y1,x2,y2,c="#8fa3b1",width=1.5,dash=""):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{width}" {dash}/>'
def dot(x,y,fill="#263a4b",r=6):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'
b=tx(25,64,"Original STG / CGTS adaptation of the Ploger-inspired time reference","small")
for i,time in enumerate([1,2,3,4]):
    x=170+i*174
    b+=rect(x-36,92,144,49,"#e2eaf0" if i%2 else "#d7ebe6")
    b+=tx(x+36,121,"L" if i%2==0 else "R","label","middle")+tx(x+36,84,str(time),"label","middle")
    b+=tx(x,166,"ta","body","middle")+tx(x+72,166,"ka","body","middle")
    b+=line(x,176,x+72,176)+dot(x,176,"#527b97",3)+dot(x+72,176,"#527b97",3)
b+=tx(25,118,"Lap tap","label")+tx(25,165,"Say","label")
b+=tx(25,212,"Keep four equal taps. Say eight equal syllables. Distinguish beat 1, not by extra force.","body")
b+=tx(25,239,"When holding the guitar, imagine the map or use a comfortable external count.","small")
make("concept-lap-map","Pulse and subdivision are independent","Four even taps left right left right; eight equally spaced syllables, two per beat.",260,b)
b=tx(25,65,"Written values in 4/4: quarter beat = 1 s at 60 BPM. Samples shown in different little cells.","small")
def note(x,y,typ,dotted=False):
    h=f'<ellipse cx="{x}" cy="{y}" rx="9" ry="6" transform="rotate(-18 {x} {y})" fill="{"#faf9f6" if typ=="half" else "#213240"}" stroke="#213240" stroke-width="2"/>'
    h+=line(x+8,y,x+8,y-34,"#213240",2)
    if typ=="eighth":h+=f'<path d="M{x+8} {y-34} q 16 7 11 19" fill="none" stroke="#213240" stroke-width="2.5"/>'
    if dotted:h+=dot(x+17,y,"#213240",2.5)
    return h
for i,(label,typ,dashed,length) in enumerate([("Quarter","quarter",False,"1 beat"),("Eighth","eighth",False,"half beat"),("Dotted quarter","quarter",True,"1½ beats"),("Half","half",False,"2 beats")]):
    x=110+i*215
    b+=line(x-35,150,x+100,150)+note(x+32,150,typ,dashed)+tx(x+32,188,label,"label","middle")+tx(x+32,211,length,"small","middle")
b+=tx(25,247,"A tie joins written values on the same pitch: one onset, continuing sound, then release.","small")
b+=line(120,300,710,300)+note(260,300,"eighth")+note(480,300,"eighth")+f'<path d="M268 312 Q371 343 475 312" fill="none" stroke="#213240" stroke-width="2"/>'
b+=line(370,272,370,319,"#7c8d99",2)+tx(260,345,"4&: new attack","small","middle")+tx(480,345,"1: held, no attack","small","middle")
make("concept-note-values","Written note values and a tie","Quarter, eighth, dotted-quarter, half note, then two eighths tied across barline. A tie does not make a second onset.",370,b)
b=tx(25,65,"Common sounding E3 and G3 remain; upper B3 moves to C4. Compare actual bass and chord root.","small")
for x,head,notes,color,root,bass in [(170,"Em",["B3","G3","E3"],"#dcebe8","E","E3"),(450,"C/E",["C4","G3","E3"],"#e2eaf4","C","E3"),(730,"C",["G3","E3","C3"],"#e2eaf4","C","C3")]:
    b+=tx(x,99,head,"label","middle")
    for i,n in enumerate(notes):
        b+=rect(x-50,115+i*37,100,30,"#dcebe8" if n in ["E3","G3"] else "#f1e3cc")
        b+=tx(x,136+i*37,n,"body","middle")
    b+=tx(x,251,f"Root {root} · bass {bass}","small","middle")
b+=line(225,132,395,132,"#b68443",2)+tx(310,121,"B3 → C4","small","middle")+line(225,169,395,169,"#528b82",2)+line(225,206,395,206,"#528b82",2)
b+=tx(25,285,"Chord root is not the same thing as the lowest sounding pitch; voicing can change without changing root.","small")
make("concept-root-bass","One change, different bass perspectives","Three isolated chord spellings Em E3 G3 B3, C/E E3 G3 C4, C C3 E3 G3, highlighting common pitches.",308,b)
b=tx(25,65,"Two groups on the same eight equal subdivisions. Quarter beats do not move.","small")
X=113;step=91
for i,cell in enumerate(["1","&","2","&","3","&","4","&"]):
    b+=tx(X+i*step,96,cell,"label","middle")
for row,(nm,starts,col,lengths) in enumerate([("R0",[0,2,6],"#45877d",[2,4,2]),("R1",[0,3,6],"#567bb0",[3,3,2])]):
    y=122+row*70
    b+=tx(22,y+22,nm,"label")
    for a,l in zip(starts,lengths):
        b+=rect(X+a*step-37,y,l*step-4,37,col+"20" if False else "#dcebe8" if row==0 else "#dfe9f5",col)
        b+=dot(X+a*step,y+18,col,5)+tx(X+a*step+15,y+23,str(l),"small")
    b+=tx(28,y+55,"+".join(map(str,lengths)),"small")
b+=tx(25,278,"The middle start shifts by one eighth (beat 2 → & of 2). Same opening and beat 4.","body")
b+=tx(25,302,"Groups ≠ note values: you can hold, stop, or accent; these are not triplet subdivisions.","small")
make("concept-group-starts","R0 / R1: identical span, different grouping","R0 group starts 1 2 4, R1 1 &2 4, with eight equal eighth-note slots and identical 4/4 pulse.",322,b)
b=tx(25,65,"Conceptual roles, not independently editable stems. Confirm playback-only before audition.","small")
b+=rect(25,90,850,57,"#dcebe8")+tx(42,113,"Recorded two-bar anchor (recurs)","label")+tx(42,134,"E2 / B2 — no third committed; actual durations matter","small")
b+=line(220,147,220,178,"#658d84",2)+line(680,147,680,178,"#658d84",2)
b+=rect(30,176,410,82,"#e1e9f4")+rect(460,176,410,82,"#f0e4ce")
b+=tx(48,203,"Living A","label")+tx(48,226,"G3 as minor-third color over E","body")+tx(48,247,"Hear alone against reference, do not dub.","small")
b+=tx(478,203,"Living B","label")+tx(478,226,"F♯4 as second/ninth color over E","body")+tx(478,247,"Separate pass; not automatic replacement.","small")
b+=tx(25,291,"Choose A or B. If A was recorded, adding B does not remove A.","body")
b+=tx(25,317,"Keep the flexible note live; or finish and rebuild a fresh compatible reference.","small")
make("concept-commitment","Keep the anchor; keep alternative colors living","Separate alternative live treatments over same repeated E/B anchor; committed recording cannot be erased by new sound.",342,b)
b=tx(25,65,"The example's four sections span eight bars, two bars per repeated reference cycle.","small")
for i,(h,sub) in enumerate([("1–2 · Invite","Reference alone"),("3–4 · Answer","Recognizable seed"),("5–6 · Transform","Different live activity"),("7–8 · Return","Motif and release")]):
    x=27+i*214
    b+=rect(x,90,200,70,"#e1eee9" if i==0 or i==3 else "#e2eaf3")
    b+=tx(x+10,114,h,"label")+tx(x+10,139,sub,"small")
    if i<3:b+=tx(x+202,129,"→","label")
    b+=rect(x,175,200,23,"#347d76")+tx(x+100,217,"same ground","small","middle")
b+=tx(25,249,"The live upper voice changes; the recurring audio does not need per-layer editing.","body")
b+=tx(25,274,"Energy and density can recede while expectation grows. Choose a real ending.","small")
make("concept-first-light-form","First Light: four cycles, one whole journey","Four sections, same recurring reference in every section, living voice moves from absence to seed, transformation and release.",296,b)
