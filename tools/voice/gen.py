import json,re,sys,subprocess,os,numpy as np,sherpa_onnx
from concurrent.futures import ThreadPoolExecutor
D=json.load(open('names.json'));N=D['names'];NO=D['notes']
norm=lambda t:re.sub(r'\s+',' ',re.sub(r"[^0-9a-zäöüß]+",' ',t.lower().replace('’','').replace("'",''))).strip()
FIX=[("Hallo, ich bin deine Trainer-Stimme. Los geht es!","Hello, I am your coach. Let's go!","Привет, я твой тренер. Поехали!"),
("Noch zehn Sekunden.","Ten seconds left.","Осталось десять секунд."),("Weiter.","Go on.","Продолжаем."),("Direkt weiter.","Straight on.","Сразу дальше."),("Danach","Then","Затем"),
("Stark. Alle Sätze geschafft.","Strong. All sets done.","Сильно! Все подходы выполнены."),("Trainer-Stimme ist an.","Coach voice is on.","Голос тренера включён."),("Als Nächstes","Up next","Следующее"),
("Gleich geht es los.","We start in a moment.","Сейчас начнём."),("Erste Übung","First exercise","Первое упражнение"),("Seite wechseln.","Switch sides.","Смени сторону."),("Gleich geht es weiter.","We continue in a moment.","Сейчас продолжим."),
("Geschafft. Starker Lauf!","Done. Strong run!","Готово. Отличная пробежка!"),("Geschafft. Stark!","Done. Well done!","Готово. Молодец!"),("Du bist bereit. Jetzt geht es richtig los.","You are ready. Now we really start.","Ты готов. Теперь начинаем по-настоящему."),
("Fertig. Gut gemacht.","Finished. Well done.","Всё. Отличная работа."),("Gleich","Coming up","Сейчас будет"),("Los.","Go!","Поехали!"),("Pause.","Rest.","Отдых."),("Arbeit.","Work.","Работа."),("Start.","Start.","Старт."),("Abgeschlossen.","Finished.","Завершено."),
("Aufwärmsatz","Warm-up set","Разминочный подход"),("Letzte Runde.","Last round.","Последний круг."),("Einlaufen.","Warm-up run.","Разминочный бег."),("ganz locker.","nice and easy.","совсем легко."),("Stark. Jetzt locker auslaufen.","Strong. Now an easy cool-down.","Отлично. Теперь лёгкая заминка."),
("Schnell!","Fast!","Быстро!"),("Locker traben.","Easy jog.","Лёгкий бег."),("Sprint!","Sprint!","Спринт!"),("Gehen.","Walk.","Шагом."),("Laufen!","Run!","Бег!"),("Zügig!","Brisk!","Бодро!"),("eine Minute","one minute","одна минута"),("deine nächste Übung","your next exercise","следующее упражнение"),
("Achtung, das Handy kann jetzt aus.","You can lock your phone now.","Теперь можно заблокировать телефон.")]
def ru(n,a,b,c):
    d,h=n%10,n%100
    return f"{n} "+(a if d==1 and h!=11 else b if 1<d<5 and not 11<h<15 else c)
NUM=[]
for s in sorted(set([*range(5,121,5),135,150,165,180,195,210,225,240,270,300])):NUM.append((f"{s} Sekunden",f"{s} seconds",ru(s,'секунда','секунды','секунд')))
NUM.append(("1 Minute","one minute","одна минута"))
for m in range(2,46):NUM.append((f"{m} Minuten",f"{m} minutes",ru(m,'минута','минуты','минут')))
for m in range(1,13):NUM.append((f"Satz {m}",f"Set {m}",f"Подход {m}"))
for m in range(1,31):NUM.append((f"Runde {m} geschafft.",f"Round {m} done.",f"Круг {m} готов."))
for m in range(1,41):NUM.append((f"{m} Wiederholungen" if m>1 else "eine Wiederholung",f"{m} rep{'s' if m>1 else ''}",ru(m,'повторение','повторения','повторений')))
for m in range(1,151):NUM.append((f"{m} Kilo",f"{m} kilo{'s' if m>1 else ''}",ru(m,'килограмм','килограмма','килограммов')))
for m in range(1,101):NUM.append((f"{m} Komma fünf Kilo",f"{m} and a half kilos",f"{m} с половиной килограмма"))
for m in range(1,61):NUM.append((f"{m}",f"{m}",f"{m}"))
RS={'Farmer’s Walk':'Farmers Wohk','Chin-ups':'Tschinn-Apps','Split Squat':'Splitt Skwott','Butterfly':'Batterflei','Preacher Curls':'Prietscher Körls','Hamstring':'Hämmstring','Crunch':'Krantsch','SZ-Stange':'Ess-Zett-Stange','Squats':'Skwotts','Squat':'Skwott','Goblet':'Gobblet','Front':'Frant','Bulgarian':'Balgärien','Step-ups':'Stepp-Apps','Thrust':'Srast','Glute Bridge':'Gluht Bridsch','Flys':'Fleis','Reverse':'Riwörs','Fly':'Flei','Bizepscurls':'Bizeps-Körls','Curls':'Körls','Curl':'Körl','Plank':'Plänk','Crunches':'Krantsches','Hanging':'Hänging','Knee':'Nie','Raises':'Rejses','Russian':'Raschen','Back Extensions':'Bäck Extenschens','Extensions':'Extenschens','Countermovement':'Kaunter-Muhwment','Jumps':'Dschamps','Jump':'Dschamp','Scapular':'Skäpjuler','Push-ups':'Pusch-Apps','Pull-ups':'Pull-Apps','Support':'Sapport','Hold':'Hohld','Pike':'Peik','Bent':'Bennt','March':'Martsch','Tuck':'Tack','Hollow':'Hollo','Active':'Äcktiw','Hang ':'Häng ','Australian':'Ohsträhljen','Rows':'Rohs','Dead':'Dedd','Bug':'Bagg','Heel':'Hiel','Taps':'Täpps','Carry':'Kärri','Assisted':'Essisted','Nordic':'Nordick','Bird':'Börd','Dog':'Dogg','Side ':'Seid ','L-Sit':'Ell-Sitt','Planche':'Plansch','Prone W':'Prohn Dabbelju','Prone T':'Prohn Ti','Lunges':'Lansches','Single Leg':'Singel Legg','Calf':'Kahf','Lever':'Lewer','Close-Grip':'Klohs-Gripp','Decline':'Diklein','Seated':'Sieted','RDL':'Err De Ell','Skater':'Skejter','Sidesteps':'Seidstepps','Face':'Fejs','Muscle-ups':'Massel-Apps','Muscle-up':'Massel-App','Pendellauf 5-10-5':'Pendellauf fünf, zehn, fünf','10 m':'zehn Meter','20 m':'zwanzig Meter'}
def clean(t):return re.sub(r'\s*[·–]\s*',', ',t).replace(' / ',', ').replace('/',', ')
def de(t):
    t=t+' '
    for k in sorted(RS,key=len,reverse=True):t=t.replace(k,RS[k])
    return clean(t.strip())
items=[]
for f in FIX+NUM:items.append((norm(f[0]),{'de':f[0],'en':f[1],'ru':f[2]}))
for i,n in enumerate(N):items.append((norm(n),{'de':de(n),'en':clean(D['tr']['en'][i]).replace(' m',' metres') if n.endswith(' m') else clean(D['tr']['en'][i]),'ru':clean(D['tr']['ru'][i])}))
for i,n in enumerate(NO):items.append((norm(n),{'de':n,'en':D['tr']['en'][len(N)+i],'ru':D['tr']['ru'][len(N)+i]}))
items.append((norm('eine Wiederholung').replace('eine','1').replace('wiederholung','wiederholungen'),{'de':'eine Wiederholung','en':'1 rep','ru':'1 повторение'}))
seen={};items=[(k,v) for k,v in items if k and not(k in seen or seen.setdefault(k,1)!=1)]
M={'de':('vits-piper-de_DE-thorsten-high',1.06),'en':('vits-piper-en_GB-cori-high',1.04),'ru':('vits-piper-ru_RU-dmitri-medium',1.04)}
SR=24000;FB=96
def enc(x):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','32k','-reservoir','0','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=x.astype('<f4').tobytes(),capture_output=True).stdout
    assert len(r)%FB==0 and r[0]==255,(len(r),r[:4]);return r
def main(l,only=None):
    d,sc=M[l];o=[f for f in os.listdir(d) if f.endswith('.onnx')][0]
    t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{d}/{o}',tokens=f'{d}/tokens.txt',data_dir=f'{d}/espeak-ng-data',length_scale=sc,noise_scale=.5,noise_scale_w=.6),num_threads=2)))
    raws=[]
    for k,v in (items if not only else [i for i in items if i[0] in only]):
        s=v[l]; s=s if re.search(r'[.!?]$',s) else s+'.'
        a=t.generate(s,sid=0,speed=1.0);x=np.array(a.samples,dtype=np.float32);r=a.sample_rate
        w=int(r*.01);e=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'));q=np.where(e>.008)[0];x=x[max(0,q[0]-w*2):q[-1]+w*5]
        n=int(len(x)*SR/r);f=np.fft.rfft(x);m=n//2+1;g=np.zeros(m,complex);c=min(m,len(f));g[:c]=f[:c];x=(np.fft.irfft(g,n)*n/len(x)).astype(np.float32)
        act=x[np.abs(x)>.02];x*=.13/np.sqrt(np.mean(act*act));x=np.tanh(x*1.1)/1.1
        h=int(SR*.012);x[:h]*=np.linspace(0,1,h);x[-h:]*=np.linspace(1,0,h);raws.append((k,np.concatenate([np.zeros(int(SR*.05)),x,np.zeros(int(SR*.05))]).astype(np.float32)))
    return raws
def beep(f,d,v=.35):
    t=np.arange(int(SR*d))/SR;return np.concatenate([np.zeros(600),np.sin(2*np.pi*f*t)*np.exp(-t*9)*v,np.zeros(600)]).astype(np.float32)
if __name__=='__main__':
    for l in sys.argv[1:]:
        raws=main(l)+[('_beep',beep(880,.4)),('_tick',beep(660,.14,.22)),('_silence',np.zeros(SR*3,dtype=np.float32))]
        with ThreadPoolExecutor(3) as ex:mp=list(ex.map(lambda r:enc(r[1]),raws))
        out=b'';ix={}
        for (k,_),b in zip(raws,mp):ix[k]=[len(out)//FB,len(b)//FB];out+=b
        R='/home/claude/mfit-nutrition/data/voice';os.makedirs(R,exist_ok=True)
        j=json.dumps(ix,ensure_ascii=False,separators=(',',':')).encode()
        # one file: 8 digits length of the index, index, sound frames
        open(f'{R}/{l}.bin','wb').write(f'{len(j):08d}'.encode()+j+out);print(l,len(raws),'clips',round(len(out)/FB*.024),'s',round(len(out)/1e6,2),'MB')
