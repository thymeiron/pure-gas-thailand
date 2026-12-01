'use client';
import {useEffect,useMemo,useState} from 'react';
import {db,configured} from '@/lib/supabase';
type Candidate={id:string;name:string;brand:string;province:string;address:string|null;source_url:string;source_name:string};
export default function CandidateDirectory({search}:{search:string}){
 const [items,setItems]=useState<Candidate[]>([]);
 const [error,setError]=useState('');
 useEffect(()=>{if(!configured())return;let alive=true;
   db().from('station_candidates').select('id,name,brand,province,address,source_url,source_name')
   .eq('review_status','needs_verification').order('created_at',{ascending:false}).limit(100)
   .then(({data,error})=>{if(!alive)return;if(error)setError('ไม่สามารถโหลดรายชื่อรอตรวจสอบได้');else setItems((data||[]) as Candidate[]);});
   return()=>{alive=false};
 },[]);
 const filtered=useMemo(()=>items.filter(x=>(x.name+' '+x.brand+' '+x.province+' '+(x.address||'')).toLowerCase().includes(search.toLowerCase().trim())),[items,search]);
 if(items.length===0&&!error)return null;
 return <div className="candidate-directory">
   <h3>สถานีจากทำเนียบ (ยังไม่ยืนยันน้ำมัน) · {filtered.length}</h3>
   <p>รายการนี้พบชื่อและที่อยู่จากทำเนียบสถานี ไม่ได้ยืนยันว่ามีเบนซิน 95 แท้ กรุณาตรวจสอบก่อนเดินทาง</p>
   {error&&<p role="alert">{error}</p>}
   {filtered.map(c=><article key={c.id} className="candidate-directory-item">
     <b>{c.name}</b><span>{c.brand} · {c.province}</span>
     <small>{c.address}</small>
     <a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.name+' '+(c.address||c.province))}
       target="_blank" rel="noopener noreferrer">ค้นหาสถานีใน Google Maps ↗</a>
   </article>)}
 </div>;
}