import { useEffect, useRef, useState } from "react";
import "./StorageScanFrame.css";

// The decoder's own green corner shaders indicate only a readable QR, not
// successful inventory validation. This independent pulse is emitted by the
// operation after the child actually enters the accepted scan queue.
export function useStorageScanFeedback() {
  const [pulse, setPulse] = useState(0);
  const serial = useRef(0), timer = useRef(null);
  function clear() {
    clearTimeout(timer.current); timer.current = null;
    setPulse(0);
  }
  function succeed() {
    clearTimeout(timer.current);
    setPulse(++serial.current);
    timer.current = setTimeout(() => { timer.current = null; setPulse(0); }, 360);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  return {pulse, succeed, clear};
}

export default function StorageScanFrame({id,visible=true,pulse=0,className=""}) {
  return <div className="storage-qr-frame" style={{display:visible?"block":"none"}}>
    <div id={id} className={"storage-qr-neutral "+className}/>
    {pulse>0&&<div key={pulse} className="storage-qr-success-pulse" data-scan-success={pulse} aria-hidden="true"/>}
  </div>;
}
