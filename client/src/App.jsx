import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownUp, ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, ChevronDown, CircleAlert, ClipboardList, Clock3, ExternalLink, LayoutDashboard, Plus, RefreshCw, Search, Trash2, Pencil, X } from 'lucide-react';
import { api } from './api';
import { emptyApplication, formatDate, jobTypes, statuses, today } from './constants';

const statusClass = value => value.toLowerCase();
const statusColor = { Saved: '#7c8898', Applied: '#4263eb', Assessment: '#ba7915', Interview: '#8b5cc7', Offer: '#168567', Rejected: '#c45358' };

function ApplicationForm({ record, close, onSave }) {
  const dialog = useRef(null);
  const [form, setForm] = useState(record ? Object.fromEntries(Object.keys(emptyApplication).map(k => [k, record[k] || emptyApplication[k]])) : { ...emptyApplication });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { dialog.current.showModal(); }, []);
  const field = (name, label, props = {}) => <label>{label}<input {...props} name={name} value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))} /></label>;
  const select = (name, label, values) => <label>{label}<select name={name} aria-label={label} value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}>{values.map(v => <option key={v}>{v}</option>)}</select></label>;
  async function submit(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError('');
    try { await onSave(form); close(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="modal" onCancel={e => { e.preventDefault(); if (!busy) close(); }}>
    <form onSubmit={submit}>
      <div className="modal-head"><div><h2>{record ? 'Edit application' : 'Add an application'}</h2><p>Keep your opportunity details in one place.</p></div><button type="button" aria-label="Close" className="icon-btn" disabled={busy} onClick={close}><X size={21}/></button></div>
      <div className="form-body">
        {error && <div className="error" role="alert"><CircleAlert size={17}/>{error}</div>}
        <div className="form-grid">
          {field('company', 'Company *', { required:true, maxLength:100, placeholder:'e.g. Frigga Cloud' })}
          {field('role', 'Role *', { required:true, maxLength:120, placeholder:'Software Developer Intern' })}
          {select('jobType', 'Job type', jobTypes)}
          {select('status', 'Status', statuses)}
          {field('location', 'Location', { maxLength:100, placeholder:'Hyderabad / Remote' })}
          {field('appliedOn', 'Applied on', { type:'date' })}
          {field('deadline', 'Next deadline', { type:'date' })}
          {field('link', 'Opportunity URL', { type:'url', maxLength:500, placeholder:'https://…' })}
        </div>
        <label>Notes<textarea rows={3} maxLength={1500} placeholder="Interview details, next steps, or reminders…" value={form.notes} onChange={e=>setForm(f=>({...f, notes:e.target.value}))}/></label>
      </div>
      <div className="modal-foot"><button className="secondary" type="button" disabled={busy} onClick={close}>Cancel</button><button className="primary" disabled={busy} type="submit">{busy ? 'Saving…' : record ? 'Save changes' : 'Add application'}</button></div>
    </form>
  </dialog>;
}

function Status({ value }) { return <span className={'status '+statusClass(value)}><i/>{value}</span>; }
function Stat({ label, value, icon: Icon, color, note }) {
  return <div className="stat"><span className={'stat-icon '+color}><Icon size={20}/></span><span className="stat-label">{label}</span><strong>{value}</strong><small>{note}</small></div>;
}
function DeadlineList({ records, open }) {
  const day = today();
  const deadlines = records.filter(r => r.deadline && !['Rejected','Offer'].includes(r.status)).sort((a,b)=>a.deadline.localeCompare(b.deadline));
  const groups = [
    { label: 'Upcoming', rows: deadlines.filter(r => r.deadline >= day) },
    { label: 'Overdue', rows: deadlines.filter(r => r.deadline < day) }
  ];
  return <section className="panel deadlines"><div className="panel-heading"><div><h2>Deadlines</h2><p>Keep your next steps in view.</p></div><CalendarDays size={20} className="muted"/></div>
    {groups.map(({label, rows}) => <div key={label}>
      <h3 className="stat-label">{label}</h3>
      {rows.length === 0 ? <p className="muted">No {label.toLowerCase()} deadlines.</p> : rows.slice(0,4).map(r => {
      const d = new Date(r.deadline+'T00:00:00');
      return <button className="deadline-row" key={r._id} onClick={()=>open(r)}><span className="date-square"><small>{d.toLocaleDateString('en',{month:'short'})}</small><b>{d.getDate()}</b></span><span className="deadline-text"><b>{r.company}</b><small>{r.role}</small></span><span className={r.deadline < today()?'overdue':'date-label'}>{r.deadline < today()?'Overdue':r.deadline===today()?'Today':formatDate(r.deadline)}</span></button>;
      })}
    </div>)}
  </section>;
}

export default function App() {
  const [records,setRecords] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('All statuses');
  const [sort,setSort] = useState('newest');
  const [form,setForm] = useState(null);
  const [changing,setChanging] = useState(null);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setRecords(await api.list()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  },[]);
  useEffect(()=>{ load(); },[load]);
  useEffect(()=>{ if (!notice) return; const t=setTimeout(()=>setNotice(''),4000); return ()=>clearTimeout(t); },[notice]);
  const counts = Object.fromEntries(statuses.map(s=>[s,records.filter(r=>r.status===s).length]));
  const activeCount = records.filter(r=>['Applied','Assessment','Interview'].includes(r.status)).length;
  const upcomingCount = records.filter(r=>r.deadline>=today() && !['Rejected','Offer'].includes(r.status)).length;
  let shown = records.filter(r=>(filter==='All statuses'||r.status===filter)&&[r.company,r.role,r.location].some(v=>v.toLowerCase().includes(query.trim().toLowerCase())));
  if (sort==='deadline') shown=[...shown].sort((a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999'));
  if (sort==='company') shown=[...shown].sort((a,b)=>a.company.localeCompare(b.company));
  async function save(data) {
    const edited = form.record;
    const saved = edited ? await api.update(edited._id,data) : await api.create(data);
    setRecords(old=>edited?old.map(r=>r._id===saved._id?saved:r):[saved,...old]);
    setNotice(edited?'Application updated.':'Application added.');
  }
  async function changeStatus(r,status) {
    setChanging(r._id); setError('');
    try {
      const saved=await api.update(r._id,{status});
      setRecords(old=>old.map(a=>a._id===r._id?saved:a)); setNotice('Status updated.');
    } catch(e) { setError(e.message); } finally { setChanging(null); }
  }
  async function remove(r) {
    if (!window.confirm('Delete the application to '+r.company+'? This cannot be undone.')) return;
    setChanging(r._id); setError('');
    try { await api.remove(r._id); setRecords(old=>old.filter(a=>a._id!==r._id)); setNotice('Application deleted.'); }
    catch(e) { setError(e.message); } finally { setChanging(null); }
  }
  const edit = record => setForm({record});
  return <>
    <header className="topbar"><div className="topbar-inner"><a className="brand" href="/"><span className="logo-mark"><BriefcaseBusiness size={22}/></span>Apply<span>Track</span></a><div className="nav-current"><LayoutDashboard size={16}/> Workspace</div><span className="personal"><span className="avatar">SF</span><span>Personal workspace</span></span></div></header>
    <main>
      <div className="hero"><div><div className="eyebrow"><span/> PLACEMENT WORKSPACE</div><h1>Application dashboard</h1><p>Organize your job search, track progress, and never miss a deadline.</p></div><button className="primary add-main" onClick={()=>setForm({record:null})} disabled={loading || !!error && records.length===0}><Plus size={19}/> New application</button></div>
      {error && <div className="error global-error" role="alert"><CircleAlert size={18}/><span>{error}</span><button className="secondary" onClick={load}><RefreshCw size={14}/> Retry</button></div>}
      {notice && <div className="toast" role="status"><Check size={18}/>{notice}<button className="icon-btn" onClick={()=>setNotice('')} aria-label="Dismiss notification"><X size={16}/></button></div>}
      <section className="stats" aria-label="Application statistics">
        <Stat label="Total applications" value={records.length} icon={BriefcaseBusiness} color="blue" note="All tracked opportunities"/>
        <Stat label="In progress" value={activeCount} icon={Clock3} color="purple" note="Applied, assessment, interview"/>
        <Stat label="Offers received" value={counts.Offer} icon={Check} color="green" note="Successful applications"/>
        <Stat label="Upcoming deadlines" value={upcomingCount} icon={CalendarDays} color="amber" note="Open future deadlines"/>
      </section>
      <div className="overview-grid">
        <section className="panel pipeline"><div className="panel-heading"><div><h2>Application pipeline</h2><p>A breakdown of your current statuses.</p></div><ClipboardList size={20} className="muted"/></div>
          <div className="pipeline-chart" role="img" aria-label={statuses.map(s=>s+': '+counts[s]).join(', ')}>
          {statuses.map(s=><div className="bar-row" key={s}><span>{s}</span><span className="bar-track"><i style={{width:records.length?counts[s]/records.length*100+'%':'0%',background:statusColor[s]}}/></span><b>{counts[s]}</b></div>)}</div>
        </section>
        <DeadlineList records={records} open={edit}/>
      </div>
      <section className="panel applications">
        <div className="panel-heading table-heading"><div><h2>My applications <span className="result-counter">{shown.length}</span></h2><p>Manage opportunities and update your application status.</p></div><button className="icon-btn refresh" aria-label="Refresh applications" onClick={load} disabled={loading}><RefreshCw size={19}/></button></div>
        <div className="toolbar"><label className="search"><Search size={18}/><input aria-label="Search applications" placeholder="Search company or role…" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="filter"><span className="sr-only">Filter by status</span><select value={filter} onChange={e=>setFilter(e.target.value)}>{['All statuses',...statuses].map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={16}/></label><label className="filter sort"><ArrowDownUp size={16}/><span className="sr-only">Sort applications</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest first</option><option value="deadline">Deadline</option><option value="company">Company A–Z</option></select><ChevronDown size={16}/></label></div>
        {loading ? <div className="empty">Loading applications…</div> : shown.length===0 ? <div className="empty"><div className="empty-icon"><BriefcaseBusiness size={27}/></div><h3>{records.length?'No matching applications':'No applications yet'}</h3><p>{records.length?'Try another search or status filter.':'Add an opportunity to start tracking your placement journey.'}</p>{records.length?<button className="secondary" onClick={()=>{setQuery('');setFilter('All statuses');}}>Clear filters</button>:<button className="primary" onClick={()=>setForm({record:null})}><Plus size={16}/> Add application</button>}</div> : <div className="table-scroll"><table><thead><tr><th>Company / role</th><th>Status</th><th>Applied on</th><th>Deadline</th><th>Actions</th></tr></thead><tbody>{shown.map(r=><tr key={r._id}><td><div className="company-cell"><span className="company-logo" style={{background:statusColor[r.status]+'18',color:statusColor[r.status]}}>{r.company.slice(0,2).toUpperCase()}</span><div><strong>{r.company}</strong><span>{r.role}</span><small>{r.jobType}{r.location?' · '+r.location:''}</small></div></div></td><td><div className="status-wrap"><Status value={r.status}/><select aria-label={'Status for '+r.company} value={r.status} disabled={changing!==null} onChange={e=>changeStatus(r,e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={13}/></div></td><td>{formatDate(r.appliedOn)}</td><td><span className={r.deadline && r.deadline<today() && !['Offer','Rejected'].includes(r.status)?'overdue':''}>{formatDate(r.deadline)}</span></td><td><div className="actions">{r.link&&<a className="icon-btn" aria-label={'Open '+r.company+' opportunity'} href={r.link} target="_blank" rel="noreferrer"><ExternalLink size={17}/></a>}<button className="icon-btn" aria-label={'Edit '+r.company} disabled={changing!==null} onClick={()=>edit(r)}><Pencil size={17}/></button><button className="icon-btn delete" aria-label={'Delete '+r.company} disabled={changing!==null} onClick={()=>remove(r)}><Trash2 size={17}/></button></div></td></tr>)}</tbody></table></div>}
      </section>
      <footer><span>ApplyTrack · A personal placement tracker</span><span>Local workspace <ArrowUpRight size={14}/></span></footer>
    </main>
    {form && <ApplicationForm record={form.record} close={()=>setForm(null)} onSave={save}/>}
  </>;
}
