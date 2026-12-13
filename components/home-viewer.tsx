'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowUpRight, Blocks, ChevronRight, Compass, DoorOpen, FileText, Footprints, House, Layers3, Maximize, Minimize, Moon, Pause, RotateCcw, Sun, X} from 'lucide-react';
import {Tabs, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {Switch} from '@/components/ui/switch';
import {ToggleGroup,ToggleGroupItem} from '@/components/ui/toggle-group';
import {Sheet, SheetClose, SheetContent, SheetTitle, SheetDescription} from '@/components/ui/sheet';
import type {HomeScene} from '@/lib/home-scene';
import {detailViews,getLayout,isLayoutVersion,layoutOptions,type LayoutVersion} from '@/lib/layouts';
import {sitePath} from '@/lib/site-path';

export default function Home() {
  const host = useRef<HTMLDivElement>(null);
  const model = useRef<HomeScene|null>(null);
  const [layout,setLayout] = useState<LayoutVersion>('social');
  const {rooms,footprints:roomFootprints} = getLayout(layout);
  const [mode, setMode] = useState('overview');
  const [selected, setSelected] = useState('living');
  const [furniture, setFurniture] = useState(true);
  const [guestBedOpen,setGuestBedOpen] = useState(false);
  const [night, setNight] = useState(false);
  const [notes, setNotes] = useState(false);
  const [roomsOpen, setRoomsOpen] = useState(false);
  const [touch, setTouch] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [position, setPosition] = useState({x:7.46, z:9.21, yaw:0});

  useEffect(() => {
    const onFullscreen = () => setExpanded(Boolean(document.fullscreenElement));
    const onEscape = (event:KeyboardEvent) => {if(event.key==='Escape'&&!document.fullscreenElement)setExpanded(false);};
    document.addEventListener('fullscreenchange',onFullscreen);
    window.addEventListener('keydown',onEscape);
    return () => {document.removeEventListener('fullscreenchange',onFullscreen);window.removeEventListener('keydown',onEscape);};
  }, []);

  useEffect(() => {
    let cancelled = false;
    import('@/lib/home-scene').then(({HomeScene}) => {
      if (cancelled || !host.current) return;
      try {
        const requested=new URLSearchParams(window.location.search).get('layout');
        const initialLayout=isLayoutVersion(requested)?requested:'social';
        model.current = new HomeScene(host.current, {onLock:setLocked, onPosition:setPosition, onContextChange:setContextLost},initialLayout);
        setLayout(initialLayout);
        setTouch(navigator.maxTouchPoints>0);
        setReady(true);
      } catch (cause) {
        console.error(cause);
        setError('Modelul nu a putut porni. Reîncarcă pagina și verifică dacă accelerarea grafică este activă.');
      }
    }).catch(() => setError('Fișierele modelului nu au putut fi încărcate. Reîncarcă pagina.'));
    return () => { cancelled = true; model.current?.dispose(); model.current = null; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    type Registry = {registerTool:(tool:Record<string,unknown>, options:{signal:AbortSignal})=>void|Promise<void>};
    const context = (document as Document & {modelContext?:Registry}).modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    try {
      void Promise.resolve(context.registerTool({
        name:'navigate_home_model', title:'Explorează o cameră',
        description:'Alege perspectiva și mută camera în încăperea selectată.',
        inputSchema:{type:'object', properties:{view:{type:'string', enum:['overview','plan','walk']}, room:{type:'string', enum:rooms.map(r=>r.id)}}, required:['view','room'], additionalProperties:false},
        annotations:{readOnlyHint:false, untrustedContentHint:false},
        execute:async (input:unknown) => {
          const value = input as {view?:string;room?:string};
          if (!value || !['overview','plan','walk'].includes(value.view??'') || !rooms.some(r=>r.id===value.room)) throw new Error('Alege o perspectivă și o cameră valide.');
          setMode(value.view!); setSelected(value.room!);
          model.current?.setMode(value.view!); model.current?.goToRoom(value.room!);
          await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
          return {view:value.view, room:value.room};
        },
      }, {signal:lifecycle.signal})).catch(()=>{});
    } catch {}
    return ()=>lifecycle.abort();
  }, [ready,layout,rooms]);

  const changeLayout = (value:LayoutVersion) => {
    if(!model.current)return;
    try{
      model.current.setLayout(value,value==='social'&&guestBedOpen);
      setError('');setLayout(value);setSelected(id=>getLayout(value).rooms.some(r=>r.id===id)?id:'living');
      const url=new URL(window.location.href);url.searchParams.set('layout',value);
      window.history.replaceState(window.history.state,'',url);
    }catch(cause){console.error(cause);setError('Varianta nu a putut fi încărcată. Reîncarcă pagina.');}
  };
  const changeMode = (value:string) => {setMode(value); model.current?.setMode(value);};
  const selectRoom = (id:string) => {setSelected(id); model.current?.goToRoom(id);setRoomsOpen(false);};
  const openNotes = () => {model.current?.unlock();setNotes(true);};
  const changeRoomsOpen = (open:boolean) => {if(open)model.current?.unlock();setRoomsOpen(open);};
  const toggleFullscreen = async () => {
    model.current?.clearKeys();
    if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});setExpanded(false);return;}
    if(expanded){setExpanded(false);return;}
    setExpanded(true);
    if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
      try{await document.documentElement.requestFullscreen();}catch{/* The expanded layout remains available. */}
    }
  };
  const roomList = () => <nav aria-label="Încăperi" className="room-list">{rooms.filter(r=>r.primary).map((r,i)=><button key={r.id} className={`room-button ${selected===r.id?'selected':''}`} aria-current={selected===r.id?'location':undefined} onClick={()=>selectRoom(r.id)}><span className="room-number">{String(i+1).padStart(2,'0')}</span><span className="room-text"><strong>{r.name}</strong><small>{r.detail}</small></span><ChevronRight size={16}/></button>)}</nav>;
  const instructions = touch
    ? mode==='walk'?'Ține apăsate săgețile pentru deplasare. Trage pe imagine pentru privire.':mode==='plan'?'Trage cu un deget. Apropie sau depărtează două degete pentru zoom.':'Un deget: rotire · Două degete: zoom și deplasare'
    : mode==='walk'?'W A S D: deplasare · Mouse: privire · Shift: pas rapid':mode==='plan'?'Derulează pentru apropiere sau depărtare.':'Trage pentru rotire · Derulează pentru apropiere';

  return <main className={`home-app ${mode==='walk'?'walk-mode':''} ${touch?'touch-device':''} ${expanded?'expanded':''}`}>
    <header className="topbar">
      <a href={sitePath('/')} className="brand" aria-label="Acasă"><span className="brand-mark"><House size={21}/></span><span>A32<span className="brand-dot"> / </span>ACASĂ</span></a>
      <div className="project-title">Acasă, împreună <span>Etajul 2</span></div>
      <div className="header-actions"><button className="room-menu-trigger" aria-haspopup="dialog" aria-expanded={roomsOpen} onClick={()=>changeRoomsOpen(true)}><DoorOpen/>Încăperi</button><button className="plain-button" onClick={openNotes} aria-label="Despre amenajare"><FileText size={16}/><span>Despre amenajare</span><ArrowUpRight size={15}/></button></div>
    </header>
    <div className="layout-bar">
      <div className="layout-heading"><strong>Compară amenajările</strong><span>Aceeași perspectivă pentru cele trei variante.</span></div>
      <ToggleGroup className="layout-switch" aria-label="Varianta de amenajare" value={[layout]} onValueChange={values=>{if(isLayoutVersion(values[0]))changeLayout(values[0]);}}>
        {layoutOptions.map(option=><ToggleGroupItem key={option.id} value={option.id} disabled={!ready||contextLost} aria-label={`${option.number} ${option.name}`}><span className="layout-number">{option.number}</span>{option.name}</ToggleGroupItem>)}
      </ToggleGroup>
      <span className="layout-detail" aria-live="polite">{layout==='social'?'Blat de 3,50 m · Mobilier la comandă':layout==='suite'?'Living liber · Ușă glisantă în perete':'Amenajarea inițială'}</span>
    </div>
    <div className="workspace">
      <aside className="room-panel">
        <div className="panel-heading"><span className="eyebrow">LOCUINȚA NOASTRĂ</span><h1>Între Lacuri</h1><p>{layout==='social'?'Două dormitoare și un birou care devine cameră de oaspeți.':'Materiale naturale. Confort. Liniște.'}</p></div>
        <div className="area-stats"><div><strong>{layout==='social'?'2 + 1':'3'}</strong><span>Dormitoare</span></div><div><strong>{layout==='suite'?'1':'2'}</strong><span>{layout==='suite'?'Birou':'Birouri'}</span></div><div><strong>{layout!=='original'?'1':'6'}</strong><span>{layout!=='original'?'Dressing':'Locuri la masă'}</span></div></div>
        <div className="room-list-label"><span>EXPLOREAZĂ LOCUINȚA</span></div>
        {roomList()}
        <div className="connection-note"><DoorOpen size={20}/><div><strong>O singură locuință</strong><p>Cele două holuri sunt unite printr-un pasaj interior.</p><button onClick={()=>selectRoom('connection')}>Vezi legătura <ArrowUpRight size={13}/></button></div></div>
        <div className="palette"><span className="eyebrow">MATERIALE ȘI FINISAJE</span><div className="swatches">{[['#79563d','Nuc'],['#dccdb5','Travertin'],['#e8dfcd','In'],['#858870','Verde măsliniu'],['#ab8c58','Alamă']].map(([color,name])=><span key={name} style={{background:color}} title={name}/>)}</div><p>Nuc · Travertin · In · Alamă</p></div>
      </aside>
      <section className="model-area" aria-label="Model interactiv al locuinței">
        <div ref={host} className="three-host"/>
        <div className="view-top"><Tabs value={mode} onValueChange={v=>changeMode(String(v))}><TabsList className="view-tabs"><TabsTrigger value="overview"><Layers3/>Vedere 3D</TabsTrigger><TabsTrigger value="plan"><Blocks/>Plan</TabsTrigger><TabsTrigger value="walk"><Footprints/>Plimbare</TabsTrigger></TabsList></Tabs><div className="view-status"><i/>{ready?'MODEL 3D':'SE ÎNCARCĂ'}</div></div>
        {(error||contextLost)&&<div className="model-error" role="alert"><h2>Vederea 3D nu este disponibilă.</h2><p>{contextLost?'Modelul se restabilește. Dacă nu reapare, reîncarcă pagina.':error}</p><button onClick={()=>window.location.reload()}>Reîncarcă pagina</button></div>}
        {!locked&&<div className="model-caption"><p>{instructions}</p></div>}
        <div className="right-tools"><button onClick={()=>{setNight(!night);model.current?.setNight(!night);}} aria-label={night?'Lumină de zi':'Lumină de seară'} title={night?'Lumină de zi':'Lumină de seară'}>{night?<Moon/>:<Sun/>}</button><button onClick={()=>model.current?.reset()} aria-label="Resetează perspectiva" title="Resetează perspectiva"><RotateCcw/></button><button onClick={toggleFullscreen} aria-label={expanded?'Ieși din ecranul complet':'Ecran complet'} title={expanded?'Ieși din ecranul complet':'Ecran complet'} aria-pressed={expanded}>{expanded?<Minimize/>:<Maximize/>}</button></div>
        <div className="north"><Compass size={32}/><span>N</span></div>
        {mode==='walk'&&!locked&&ready&&!contextLost&&<button className="enter-walk" onClick={()=>model.current?.lock()}><Footprints size={20}/>Începe plimbarea<span>{touch?'Folosește săgețile și trage pe imagine.':'Esc eliberează mouse-ul'}</span></button>}
        {mode==='walk'&&locked&&<div className="crosshair"/>}
        {mode==='walk'&&locked&&<><fieldset className="touch-controls" aria-label="Comenzi de deplasare">{[['ArrowLeft','←','Stânga'],['ArrowUp','↑','Înainte'],['ArrowDown','↓','Înapoi'],['ArrowRight','→','Dreapta']].map(([key,label,name])=><button key={key} data-direction={key} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);model.current?.setTouchKey(e.pointerId,key);}} onPointerUp={e=>model.current?.setTouchKey(e.pointerId,null)} onPointerCancel={e=>model.current?.setTouchKey(e.pointerId,null)} onLostPointerCapture={e=>model.current?.setTouchKey(e.pointerId,null)} aria-label={name}>{label}</button>)}</fieldset><button className="pause-walk" onClick={()=>model.current?.unlock()}><Pause/>Pauză</button></>}
        <div className="view-bottom"><div className="mini-map"><span>EȘTI AICI</span><svg viewBox="-1 -1 16.2 12.1" aria-label="Harta locuinței">{rooms.filter(r=>r.id!=='connection').map(r=><polygon key={r.id} points={(roomFootprints[r.id]??[[r.x,r.z],[r.x+r.w,r.z],[r.x+r.w,r.z+r.d],[r.x,r.z+r.d]]).map(p=>p.join(',')).join(' ')} fill={r.id===selected?'#bd9d75':'#e2ded4'} stroke="#fff" strokeWidth=".1"/>)}<circle cx={position.x} cy={position.z} r=".26" fill="#3f5847" stroke="white" strokeWidth=".12"/></svg></div></div>
        <footer className="model-footer">
          {layout==='social'?<select className="detail-views" aria-label="Perspective V3" value="" disabled={!ready||contextLost} onChange={event=>{
            const index=Number(event.target.value);
            model.current?.showDetail(index);
            setMode('walk');setSelected(detailViews[index].room);
          }}>
            <option value="" disabled>Detalii 3D</option>
            {detailViews.map((view,i)=><option key={view.name} value={i}>{view.name}</option>)}
          </select>:<span>Acasă, împreună</span>}<div>
          {layout==='social'&&<label htmlFor="guest-bed" title="Divanul din camera de oaspeți">
            <Switch id="guest-bed" checked={guestBedOpen} disabled={!ready||contextLost||!furniture} onCheckedChange={open=>{
              model.current?.setLayout('social',open);
              setGuestBedOpen(open);
              selectRoom('master');
            }} aria-label="Pat extins în camera de oaspeți"/>Pat extins
          </label>}
          <label htmlFor="furnishings"><Switch id="furnishings" checked={furniture} onCheckedChange={v=>{setFurniture(v);model.current?.setFurniture(v);}} aria-label="Arată mobilierul"/>Mobilier</label></div><button onClick={openNotes}><FileText size={14}/>Detalii</button></footer>
      </section>
    </div>
    <Sheet open={roomsOpen} onOpenChange={changeRoomsOpen}><SheetContent side="left" className="rooms-sheet" showCloseButton={false}><SheetClose className="notes-close" aria-label="Închide"><X size={20}/></SheetClose><SheetTitle>Încăperi</SheetTitle><SheetDescription>Alege un loc pentru a muta perspectiva.</SheetDescription>{roomList()}<button className="connection-link" onClick={()=>selectRoom('connection')}><DoorOpen/>Vezi pasajul interior<ChevronRight/></button></SheetContent></Sheet>
    <Sheet open={notes} onOpenChange={setNotes}><SheetContent className="source-sheet" showCloseButton={false}><SheetClose className="notes-close" aria-label="Închide"><X size={20}/></SheetClose><SheetTitle>Despre amenajare</SheetTitle><SheetDescription>O locuință gândită pentru întreaga familie.</SheetDescription><div className="source-body">
      {layout==='social'?<>
        <h3>Birou și cameră de oaspeți</h3>
        <p>În camera de est, un birou de 1,42 m stă lângă lumina balconului, vizavi de divan. Activează „Pat extins” pentru a vedea cum se transformă salteaua de 80 × 200 cm într-un pat dublu de 160 × 200 cm. Cu scaunul la birou, rămân aproximativ 97 cm de trecere. Ușa glisează în perete, iar ambele ieșiri pe balcon rămân accesibile.</p>
        <h3>Patru locuri la fereastră</h3>
        <p>Masa din nuc de 1,20 × 0,82 m are un picior central, două scaune și o banchetă pentru doi cu depozitare. Colțarul, măsuța și televizorul s-au mutat cu 47 cm spre fereastră. La intrarea în living rămân circa 1,38 m lângă șezlong, iar între canapea și banchetă circa 84 cm.</p>
        <h3>Două suprafețe de lucru</h3>
        <p>Frigiderul și cămara încadrează nișa de cafea pe peretele de vest. Blatul principal de 3,50 m continuă cu 35 cm de blat mai puțin adânc în dreptul ghenei. Între chiuvetă și plită rămân 1,53 m pentru pregătirea mesei. Mașina de spălat vase stă lângă chiuvetă.</p>
        <p>Între canapea și bucătărie rămân peste 1,20 m. Măsuța de 76 × 40 cm are capete rotunde, blat din travertin și un raft din nuc. Sertarele banchetei de la intrare și birourile au muchii rotunjite.</p>
        <h3>Intrarea principală din est</h3>
        <p>Ușa de est este liberă. Bancheta cu sertar, cuierul și dulapul de deasupra sunt integrate în mobilierul pentru haine. Oglinda se află pe peretele opus.</p>
        <h3>Dulap mobil la intrarea de vest</h3>
        <p>Un dulap de 98 × 40 cm, înalt de 2,48 m, maschează temporar ușa de vest. Are trei niveluri pentru încălțăminte, o nișă pentru chei și rafturi pentru obiecte ușoare. Din „Detalii 3D”, alege „Dulap vest”, apoi „Acces liber”. Dulapul rulează pe patru role cu frână centralizată și se rotește sub un ghidaj de tavan. Lângă perete rămâne un culoar de circa 1 m.</p>
        <p>Înainte de execuție, verifică dacă ușa poate fi acoperită, precum și prinderea ghidajului, stabilitatea, greutatea încărcată și efortul de manevrare. Dacă ușa trebuie să rămână liberă, păstrează dulapul în poziția laterală.</p>
        <h3>Debara la intrare</h3>
        <p>Lângă intrarea de vest, în locul grupului sanitar, sunt rafturi pentru textile și cutii, un dulap înalt pentru aspirator și un corp îngust în fața ghenei. Mașina de spălat rămâne mascată sub blat.</p>
        <h3>Dormitor și dressing</h3>
        <p>Fronturile glisante se aliniază la închidere. Colțul cu raza de 36 cm continuă linia dulapurilor de la picioarele patului spre dressing. O a doua curbă, de 15 cm, leagă latura cu oglindă. Soclul retras și cornișa din nuc urmează întregul contur. La picioarele patului rămân circa 78 cm, iar în dreptul banchetei de la fereastră 1,50 m.</p>
        <p>Verifică dimensiunile, instalațiile și feroneria la fața locului înainte de execuție.</p>
      </>:layout==='suite'?<><h3>Living cu bucătărie</h3><p>Livingul are doar bucătăria, masa, canapeaua și televizorul. Colțarul, măsuța și comoda televizorului au fost scoase. Bucătăria este pe un singur perete. Un dulap îngust pentru alimente, cu sertar extractibil, acoperă ghena tehnică pătrată de la capătul blatului. Urmează frigiderul încorporat, chiuveta, mașina de spălat vase, blatul de lucru și plita, cu cuptorul dedesubt. Între chiuvetă și plită rămân circa 93 cm de blat.</p><p>Masa de 1,70 × 0,85 m este orientată spre fereastra de est. Are șase locuri: trei scaune și o bancă tapițată pentru trei persoane, la peretele de sud. Banca se oprește la stâlpul pătrat din colț. Capătul mesei este la circa 30 cm de fereastră, iar fereastra rămâne liberă.</p><p>Canapeaua de 2,20 m, cu șezlong de 1,63 m, și televizorul de 55 de inch sunt în partea de vest, la circa 3 m de fereastră. Șezlongul este la capătul de vest, astfel trecerea spre masă rămâne liberă. Televizorul este pe peretele de sud, pe un panou din lamele de nuc care ascunde cablurile. Fereastra rămâne lateral față de ecran, deci nu se reflectă direct în el. De pe canapea, ecranul ocupă circa 38° din câmpul vizual. În spatele canapelei rămân circa 1,22 m pentru gătit.</p></>:<><h3>Bucătărie și loc de luat masa</h3><p>Bucătăria spațioasă ocupă fostul salon din apartamentul din dreapta. Masa de 1,90 × 0,90 m are șase scaune tapițate. Un colțar verde-salvie de 2,45 × 2,00 m și o măsuță ovală creează un al doilea loc de relaxare, fără televizor. Dulapurile până la tavan, sertarele adânci și electrocasnicele integrate păstrează blatul liber.</p></>}
      {layout==='suite'?<>
        <h3>Dormitor matrimonial și dressing</h3><p>Fostul living devine dormitor. Dulapurile sunt pe peretele nou și pe peretele din fața patului. Peretele de deasupra patului rămâne liber. Toate dulapurile din dormitor și din dressing au uși glisante, aceleași fronturi și aceeași înălțime de 2,65 m. Lângă ușă, pe peretele nou, un dulap de 1,70 m, adânc de 60 cm, are bare pentru haine. Dulapul stă liber în fața zonei în care culisează ușa și nu se fixează în acel perete. Pe peretele din fața patului, dulapurile până la tavan au doar 40 cm adâncime, cu bare extractibile, rafturi și sertare. Ușile glisante nu ocupă spațiu la deschidere, iar la piciorul patului rămân circa 78 cm.</p><p>Patul de 2 × 2 m este centrat între fereastră și dulapul nou, cu circa 1,05 m liberi pe fiecare latură. Între draperie și stâlpul pătrat, un raft îngust este aliniat cu fața stâlpului. Dormitorul nu are televizor. Peretele nou are 12,5 cm, are o întoarcere scurtă spre camera copilului și ascunde o ușă glisantă de 1 m. Tocul ușii trebuie confirmat de furnizor pentru acest perete. Holul comun păstrează accesul la baie și la celelalte camere.</p>
        <h3>Un dressing în locul biroului</h3><p>Dressingul se extinde din fostul birou spre dormitor. Două dulapuri închise din nuc, de 2,20 m și 1,49 m, au uși glisante, 2,65 m înălțime și o oglindă înaltă. Dulapul de est se unește cu dulapurile din fața patului într-un colț curat: fețele sunt pe aceeași linie, spatele este pe linia peretelui, iar partea de sus este la aceeași înălțime. Sub fereastră, o banchetă cu două sertare adânci pornește de la stâlpul pătrat și se oprește la dulapul de sud. Deasupra ferestrei, un dulap folosește spațiul până la tavan. Sticla dintre ele rămâne liberă. Ghena din colț rămâne ascunsă în spatele celor două dulapuri. O draperie de in pe o șină din tavan, aliniată cu fețele dulapurilor, poate separa dressingul de pat noaptea.</p>
        <h3>Spațiu pentru trecere</h3><p>Planul propus păstrează circa 1,05 m pe fiecare latură a patului, 0,78 m între pat și linia dulapurilor din față și a dressingului. Culoarul dressingului are circa 1,50 m. În living, trecerea de la intrare pe lângă canapea are circa 0,9 m, iar între canapea și masă rămân circa 0,84 m. Holul din dreptul băii are circa 1,08 m. Suprafața închisă este de circa 21,03 m², inclusiv zona de dressing de 5,69 m². Valorile sunt calculate din model și trebuie verificate la fața locului.</p>
      </>:layout==='original'?<><h3>Un living pentru relaxare</h3><p>Canapeaua verde-salvie, cele două fotolii crem și măsuța ovală din lemn completează zona cu televizor. Canapeaua ajunge la capătul peretelui din spate, în locul lampadarului. Un fotoliu este mutat lateral pentru a elibera zona televizorului. Mobilierul din lemn și textilele naturale completează zona de relaxare. Al doilea birou se află în locul fostei bucătării, integrat în mobilier.</p></>:null}
      <h3>Depozitare în hol</h3><p>Holul către bucătărie are un dulap pentru paltoane, jachete și încălțăminte. Ușile glisante păstrează trecerea liberă.</p>
      {layout==='original'?<><h3>Camera fetiței</h3><p>Patul-căsuță are un cadru din lemn și lumină caldă. Norii luminoși, dulapul închis pentru cărți și jucării și cortul de lectură completează spațiul de joacă. Textilele crem și roz pudrat păstrează atmosfera calmă.</p></>:<><h3>Camera copilului</h3><p>{rooms.find(r=>r.id==='guest')?.description}</p><h3>Gaming și birou</h3><p>{rooms.find(r=>r.id==='daughter')?.description}</p></>}
      <h3>Balcoane verzi</h3><p>Băncile cu spațiu de depozitare, pernele de exterior, jardinierele și panourile cu plante transformă balcoanele în locuri de relaxare. Mobilierul este așezat lângă clădire, iar traseele către uși rămân libere.</p>
      <h3>Uși și băi</h3><p>Ușa {layout==='original'?'camerei de oaspeți':'camerei copilului'} este pe peretele dinspre hol, aproape de deschiderea din planul etajului. Golul nedorit din peretele băii a fost închis. Căzile, lavoarele și vasele WC sunt orientate conform planurilor.</p>
      <h3>Plimbare</h3><p>Mobilierul aflat la cel mult 20 cm de un perete nu oprește deplasarea. Mobilierul separat de pereți rămâne un obstacol. Pereții și structura rămân solide.{layout==='social'?' În V3, mobilierul fix din camera de oaspeți, bucătărie, dressing și debara, precum și dulapul mobil, opresc deplasarea și lângă perete.':''}</p><h3>Despre model</h3><p>Modelul urmărește conturul și pozițiile pereților din documentele furnizate. Unele detalii și înălțimea camerelor sunt estimări. Deschiderea dintre apartamente este o propunere și trebuie verificată de un inginer structurist înainte de lucrări.</p>
    </div></SheetContent></Sheet>
  </main>;
}
