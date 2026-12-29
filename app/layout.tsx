import './style.css';
import './yiguirro.css';
import './design.css';
import { PrivacyNotice } from '../components/PrivacyNotice';
export const metadata={title:'QTTs — ¿Qué tan tico sos?',description:'¿Qué tan tico sos? Jugá una racha de preguntas con Quco.',manifest:'/manifest.webmanifest',icons:{icon:[{url:'/brand/icon-192.png',sizes:'192x192',type:'image/png'},{url:'/brand/icon-512.png',sizes:'512x512',type:'image/png'}],apple:'/brand/icon-192.png'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}<PrivacyNotice /></body></html>}
