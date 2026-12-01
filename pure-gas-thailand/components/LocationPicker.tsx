'use client';
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import type { LatLngTuple } from 'leaflet';

function MapPickerEvents({onChange}:{onChange:(lat:number,lon:number)=>void}) {
  useMapEvents({click:e=>onChange(e.latlng.lat,e.latlng.lng)});
  return null;
}
function Recenter({center}:{center:LatLngTuple}) {
  const map=useMap();
  useEffect(()=>{map.setView(center,map.getZoom());},[map,center[0],center[1]]);
  return null;
}
export default function LocationPicker({
  latitude,longitude,onChange
}:{
  latitude:number|null; longitude:number|null; onChange:(lat:number,lon:number)=>void
}) {
  const valid=latitude!==null&&longitude!==null&&Number.isFinite(latitude)&&Number.isFinite(longitude)
    &&latitude>=5&&latitude<=21&&longitude>=97&&longitude<=106;
  const center:LatLngTuple=valid?[latitude!,longitude!]:[13.7563,100.5018];
  return <div className="location-picker-map" role="group" aria-label="เลือกพิกัดปั๊มจากแผนที่">
    <MapContainer center={center} zoom={valid?15:7} scrollWheelZoom style={{height:'100%',width:'100%'}}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
      <MapPickerEvents onChange={onChange}/>
      {valid&&<><Recenter center={center}/><Marker position={center} draggable eventHandlers={{dragend:event=>{
        const target=event.target as {getLatLng:()=>{lat:number;lng:number}};
        const p=target.getLatLng();onChange(p.lat,p.lng);
      }}}/></>}
    </MapContainer>
  </div>;
}
