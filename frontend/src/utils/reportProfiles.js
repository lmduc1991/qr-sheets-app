const field = (id, label, type = "text") => ({ id, label, type });
const qr = field("qr","QR / White Code");
const timestamp = field("timestamp","Scan / save timestamp","auto");
const note = field("note","Note");
const size = field("size","Size","read");
const number = field("number","Report reference (No.) – optional","read");
const packingFields = [
  size, number, field("processingQuantity","Processing quantity (lookup)","read"),
  field("packingDate","Packing date","date"), field("packingQuantity","Packing quantity","number"),
  field("binNumber","Bin number"), field("unpackingDate","Unpacking date","date"),
  field("unpackingQuantity","Unpacking quantity","number"), note, timestamp,
];
const packingModes = [
  {id:"packing", label:"Packing", write:["packingDate","packingQuantity","binNumber","note"]},
  {id:"unpacking",label:"Unpacking",write:["unpackingDate","unpackingQuantity","note"]},
];
const storageModes = [{id:"IN",label:"IN – Put inside",write:["note"]},{id:"OUT",label:"OUT – Take out",write:["note"]}];
export const REPORT_PROFILES = {
  harvest: { label:"Harvest / Processing", keys:["qr"], fields:[qr,
    field("harvestDate","Harvest date","date"),field("shootCount","Number of shoots","number"),
    field("shoot1","Shoot 1 length","number"),field("shoot2","Shoot 2 length","number"),
    field("photoCount","Photo count","auto"),field("processingDate","Processing date","date"),
    field("xl","XL","number"),field("l","L","number"),field("m","M","number"),
    field("s","S","number"),field("orCount","OR quantity","number"),note,timestamp],
    modes:[
      {id:"harvest",label:"Harvest",write:["harvestDate","shootCount","shoot1","shoot2","photoCount","note"]},
      {id:"processing",label:"Processing",write:["processingDate","xl","l","m","s","orCount","note"]}
    ]},
  bag: {label:"Bag Scanning",keys:["parent","child"],fields:[field("parent","Bag label"),field("child","Vine ID"),
    field("membership","IN / OUT status","auto"),timestamp,note],modes:storageModes},
  bin: {label:"Bin Scanning",keys:["parent","child"],fields:[field("parent","Bin label"),field("child","Bag label"),
    field("membership","IN / OUT status","auto"),timestamp,note],modes:storageModes},
  label: {label:"Label Check",keys:["first","second"],fields:[field("first","First label / A"),field("second","Second label / B"),
    field("result","Check result / review status","auto"),size,note,timestamp],
    modes:[{id:"pair",label:"One for one",write:[]},{id:"many",label:"Many for one (keep label B)",write:[]}]},
  or: {label:"Own Rooted (OR)",keys:["qr"],fields:[qr,...packingFields],modes:packingModes},
  graft: {label:"Grafting",keys:["qr"],fields:[field("qr","Combination label QR"),
    field("scion","Scion QR","scan"),field("rootstock","Rootstock QR","scan"),...packingFields],modes:packingModes},
};
export const REPORT_GROUPS = { harvest:["harvest"],storage:["bag","bin"],packing:["or","graft"],label:["label"] };
export const isStorageProfile = (profile) => profile==="bag"||profile==="bin";
export function reportRequiredFields(profile,mode) {
  const required=[...REPORT_PROFILES[profile].keys];
  if(isStorageProfile(profile)) required.push("membership");
  if(profile==="label") required.push("result");
  if(profile==="graft" && mode==="packing") required.push("scion","rootstock");
  if((profile==="graft"||profile==="or") && mode==="packing") required.push("processingQuantity","packingQuantity","packingDate");
  if((profile==="graft"||profile==="or") && mode==="unpacking") required.push("processingQuantity","packingQuantity","unpackingQuantity","unpackingDate");
  return required;
}
export function reportScanFields(profile,mode) {
  const def=REPORT_PROFILES[profile];
  if(profile==="graft" && mode==="packing") return [def.fields.find(f=>f.id==="scion"),def.fields.find(f=>f.id==="rootstock")];
  if(profile==="label"&&mode==="many") return ["second","first"].map(key=>def.fields.find(f=>f.id===key));
  return def.keys.map(key=>def.fields.find(f=>f.id===key));
}
export const requiresConfirmation = (profile)=>profile==="harvest";
export function reportSheetId(value) {
  const m=String(value||"").trim().match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)(?:[/?#]|$)/);
  return m ? m[1] : "";
}
