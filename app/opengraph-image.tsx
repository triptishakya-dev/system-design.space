import { ImageResponse } from 'next/og';
export const alt = 'System Design Space — learn system design and architecture';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() {
  return new ImageResponse(<div style={{height:'100%',width:'100%',display:'flex',flexDirection:'column',justifyContent:'center',padding:'90px',background:'linear-gradient(135deg,#0b0c18,#242044)',color:'#f4f1ff'}}><div style={{fontSize:32,color:'#c8b8ff',letterSpacing:3}}>SYSTEM DESIGN SPACE</div><div style={{fontSize:72,fontWeight:700,marginTop:30}}>Understand. Design. Scale.</div><div style={{fontSize:30,marginTop:25,color:'#c9c9e3'}}>Architecture lessons, practical examples, and interview preparation</div></div>,size);
}
