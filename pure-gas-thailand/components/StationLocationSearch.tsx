'use client';
import {useState} from 'react';
type Feature={geometry:{coordinates:[number,number]};properties:{name?:string;street?:string;housenumber?:string;city?:string;state?:string;country?:string;countrycode?:string;postcode?:string}};
type Props={initialQuery:string;onChoose:(latitude:number,longitude:number,label:string)=>void};
export default function StationLocationSearch({initialQuery,onChoose}:Props){
  const [query,setQuery]=useState(initialQuery);
  const [results,setResults]=useState<{lat:number;lon:number;label:string}[]>([]);
  const [loading,setLoading]=useState(false);
  const [message,setMessage]=useState('');
  const [lastSearch,setLastSearch]=useState(0);
  async function search(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const term=query.trim();
    if(term.length<3){setMessage('กรอกชื่อปั๊มหรือที่อยู่อย่างน้อย 3 ตัวอักษร');return;}
    if(loading)return;
    if(Date.now()-lastSearch<1500){setMessage('กรุณาเว้นระยะก่อนค้นหาครั้งถัดไป');return;}
    setLastSearch(Date.now());setLoading(true);setResults([]);setMessage('');
    const abort=new AbortController();const timeout=setTimeout(()=>abort.abort(),10000);
    try{
      // Photon demo server: manual, low-volume Admin search only. Never batch or auto-complete.
      const url='https://photon.komoot.io/api/?'+new URLSearchParams({q:term,limit:'6',lang:'en'});
      const response=await fetch(url,{signal:abort.signal,headers:{Accept:'application/json'}});
      if(!response.ok)throw new Error('ระบบค้นหาภายนอกตอบกลับ '+response.status);
      const body=await response.json() as {features?:Feature[]};
      const found=(body.features||[]).filter(f=>{
        const coords=f.geometry?.coordinates;
        const code=f.properties?.countrycode?.toLowerCase();
        return coords?.length===2 && Number.isFinite(coords[0]) && Number.isFinite(coords[1])
          && coords[1]>=5 && coords[1]<=21 && coords[0]>=97 && coords[0]<=106
          && (!code || code==='th');
      }).map(f=>{
        const p=f.properties;
        const label=[p.name,[p.housenumber,p.street].filter(Boolean).join(' '),p.city,p.state,p.postcode].filter(Boolean).join(', ');
        return {lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0],label:label||'ตำแหน่งจาก OpenStreetMap'};
      });
      setResults(found);
      if(!found.length)setMessage('ไม่พบตำแหน่งที่ตรงกัน ลองค้นชื่อสาขา/ถนน/อำเภอ หรือปักหมุดจากแผนที่เอง');
    }catch(err){setMessage(err instanceof Error&&err.name==='AbortError'?'ค้นหานานเกินไป ลองใหม่อีกครั้ง':'ค้นหาไม่สำเร็จ ใช้ Google Maps หรือปักหมุดด้วยตนเองได้');}
    finally{clearTimeout(timeout);setLoading(false);}
  }
  return <section className="admin-place-search" aria-label="ค้นหาพิกัดสถานีบริการ">
    <b>ค้นหาตำแหน่งจากชื่อปั๊มหรือที่อยู่</b>
    <form onSubmit={search} className="admin-place-search-form">
      <input aria-label="ชื่อปั๊มหรือที่อยู่สำหรับค้นหาตำแหน่ง" value={query} onChange={e=>setQuery(e.target.value)} placeholder="ชื่อปั๊ม ถนน อำเภอ จังหวัด" maxLength={180}/>
      <button className="btn outline" disabled={loading} type="submit">{loading?'กำลังค้นหา...':'ค้นหาพิกัด'}</button>
    </form>
    {message&&<p role="status">{message}</p>}
    {results.length>0&&<div className="admin-place-results" aria-label="ผลการค้นหาตำแหน่ง">
      {results.map((item,i)=><button key={i} type="button" onClick={()=>{onChoose(item.lat,item.lon,item.label);setResults([]);setMessage('เลือกพิกัดแล้ว กรุณาตรวจหมุดบนแผนที่ก่อนอนุมัติ');}}>
        <strong>{item.label}</strong>
        <small>{item.lat.toFixed(6)}, {item.lon.toFixed(6)} · เลือกตำแหน่งนี้</small>
      </button>)}
    </div>}
    <small>ข้อมูลตำแหน่ง © OpenStreetMap contributors / Photon (komoot) อาจคลาดเคลื่อนหรือไม่มีสาขาที่ค้นหา โปรดตรวจชื่อ ที่อยู่ และหมุดจริง ไม่ใช่หลักฐานว่าน้ำมันชนิดใดมีจำหน่าย</small>
  </section>;
}
