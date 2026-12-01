'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import StationLocationSearch from '@/components/StationLocationSearch';
const LocationPicker = dynamic(()=>import('@/components/LocationPicker'),{ssr:false,loading:()=> <p>กำลังโหลดแผนที่ตรวจตำแหน่ง...</p>});
import { db } from '@/lib/supabase';
type Candidate = {
  id:string;name:string;brand:string;province:string;address:string|null;
  source_url:string;source_name:string;review_status:string;
  latitude:number|null;longitude:number|null;
};
export default function CandidateReview({candidate,onDone}:{candidate:Candidate;onDone:()=>Promise<void>}) {
  const [open,setOpen]=useState(false);
  const [name,setName]=useState(candidate.name);
  const [lat,setLat]=useState(candidate.latitude==null?'':String(candidate.latitude));
  const [lon,setLon]=useState(candidate.longitude==null?'':String(candidate.longitude));
  const [evidence,setEvidence]=useState('');
  const [note,setNote]=useState('');
  const [confirmed,setConfirmed]=useState(false);
  const [locationChecked,setLocationChecked]=useState(false);
  const [locationLabel,setLocationLabel]=useState('');
  const [busy,setBusy]=useState(false);
  const [feedback,setFeedback]=useState('');
  async function approve(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!confirmed){setFeedback('กรุณายืนยันว่าเป็นเบนซิน 95 แท้ ไม่ใช่แก๊สโซฮอล์ 95');return;}
    if(!locationChecked){setFeedback('กรุณาตรวจสอบหมุดและยืนยันว่าพิกัดตรงกับสาขาจริง');return;}
    const latitude=Number(lat),longitude=Number(lon);
    if(!lat||!lon||!Number.isFinite(latitude)||!Number.isFinite(longitude)||latitude<5||latitude>21||longitude<97||longitude>106){setFeedback('กรุณาใส่ GPS จริงของสาขานี้');return;}
    if((evidence.trim()&&!evidence.trim().startsWith('https://'))||note.trim().length<20){setFeedback('ระบุวิธีและวันที่ตรวจสอบให้ชัดเจนอย่างน้อย 20 ตัวอักษร ลิงก์หลักฐานไม่บังคับ');return;}
    setBusy(true);setFeedback('');
    const {error}=await db().rpc('approve_station_candidate',{
      p_candidate_id:candidate.id,p_display_name:name.trim(),
      p_latitude:latitude,p_longitude:longitude,
      p_evidence_url:evidence.trim(),p_verification_note:note.trim(),
      p_confirm_benzine95:true
    });
    setBusy(false);
    if(error){setFeedback(error.message);return;}
    setFeedback('อนุมัติแล้ว — สถานีจะแสดงเป็นหมุดบนแผนที่');
    await onDone();
  }
  const fieldStyle:React.CSSProperties={display:'block',width:'100%',padding:'10px',border:'1px solid #ccd4cd',borderRadius:8,fontSize:16,marginTop:5};
  const mapSearch='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(candidate.name+' '+(candidate.address||candidate.province));
  return <article style={{background:'white',border:'1px solid #ddd',padding:14,margin:'10px 0',borderRadius:10}}>
    <b>{candidate.name}</b>
    <p>{candidate.brand} · {candidate.province}</p>
    <p>{candidate.address||'ยังไม่มีที่อยู่'}</p>
    <p><a href={candidate.source_url} target="_blank" rel="noopener noreferrer" style={{color:'#286644'}}>ทำเนียบสถานีต้นทาง ↗</a>{' · '}<a href={mapSearch} target="_blank" rel="noopener noreferrer" style={{color:'#286644'}}>ค้นหาปั๊มใน Google Maps ↗</a></p>
    <small style={{display:'block',marginBottom:12}}>ยังไม่มีการยืนยันว่าเป็นเบนซิน 95 แท้ — ข้อมูลทำเนียบและภาพที่ระบุแค่ “95” ยังไม่เพียงพอ</small>
    {!open&&<button className="btn outline" type="button" onClick={()=>setOpen(true)}>ตรวจสอบหลักฐาน / อนุมัติ</button>}
    {open&&<form onSubmit={approve} style={{display:'grid',gap:12,marginTop:14}}>
      <label>ชื่อปั๊มที่แสดงบนแผนที่<input style={fieldStyle} value={name} required minLength={3} maxLength={120} onChange={e=>setName(e.target.value)}/></label>
      <StationLocationSearch initialQuery={[candidate.name,candidate.address||candidate.province].join(' ')} onChoose={(latitude,longitude,label)=>{setLat(latitude.toFixed(6));setLon(longitude.toFixed(6));setLocationLabel(label);setLocationChecked(false);setFeedback('');}}/>
      {locationLabel&&<p style={{fontSize:12,color:'#286644'}}>ผลการค้นหาที่เลือก: {locationLabel}</p>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:10}}>
        <label>Latitude *<input style={fieldStyle} type="number" inputMode="decimal" step="any" placeholder="13.7563" required value={lat} onChange={e=>{setLat(e.target.value);setLocationChecked(false);}}/></label>
        <label>Longitude *<input style={fieldStyle} type="number" inputMode="decimal" step="any" placeholder="100.5018" required value={lon} onChange={e=>{setLon(e.target.value);setLocationChecked(false);}}/></label>
      </div>
      <p style={{fontSize:12,margin:0}}>ตรวจหมุดจากแผนที่ด้านล่าง สามารถแตะตำแหน่งหรือเลื่อนหมุดเพื่อแก้พิกัดได้ (ไม่ใช่การยืนยันชนิดน้ำมัน)</p>
      <LocationPicker latitude={lat.trim()!==''?Number(lat):null} longitude={lon.trim()!==''?Number(lon):null} onChange={(latitude,longitude)=>{setLat(latitude.toFixed(6));setLon(longitude.toFixed(6));setLocationChecked(false);}}/>
      <label style={{display:'flex',alignItems:'flex-start',gap:10,fontWeight:600}}><input type="checkbox" style={{width:20,height:20,flexShrink:0}} checked={locationChecked} onChange={e=>setLocationChecked(e.target.checked)}/><span>ตรวจชื่อสาขา ที่อยู่ และตำแหน่งหมุดบนแผนที่แล้วว่าถูกต้อง</span></label>
      <label>ลิงก์รูปหัวจ่ายหรือหลักฐาน (ไม่บังคับ)<input style={fieldStyle} type="url" placeholder="https://... (ถ้ามี)" value={evidence} onChange={e=>setEvidence(e.target.value)}/></label>
      <label>วิธีตรวจสอบว่าเป็นเบนซิน 95 แท้ และวันที่ตรวจสอบ *<textarea style={{...fieldStyle,minHeight:95}} required minLength={20} placeholder="เช่น โทรสอบถามพนักงานสาขาเมื่อวันที่... และยืนยันว่าเป็นเบนซิน 95 แท้ ไม่มีเอทานอล ไม่ใช่แก๊สโซฮอล์ 95" value={note} onChange={e=>setNote(e.target.value)}/></label>
      <label style={{display:'flex',alignItems:'flex-start',gap:10,fontWeight:600}}>
        <input style={{width:20,height:20,flexShrink:0}} type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>
        <span>ตรวจหลักฐานของสาขานี้แล้วว่าเป็น “เบนซิน 95 แท้ ไม่มีเอทานอล” ไม่ใช่แก๊สโซฮอล์ 95 และพิกัดถูกต้อง</span>
      </label>
      {feedback&&<p role="alert" style={{background:'#fff4d9',padding:10,borderRadius:8}}>{feedback}</p>}
      <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
        <button type="submit" disabled={busy||!confirmed||!locationChecked} className="btn primary">{busy?'กำลังตรวจสอบ...':'ยืนยันและเผยแพร่หมุด'}</button>
        <button type="button" disabled={busy} className="btn outline" onClick={()=>setOpen(false)}>ยกเลิก</button>
      </div>
    </form>}
  </article>;
}
