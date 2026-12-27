import {MAX_CART_QUANTITY,type CartLine} from './types';

function limit(line:CartLine){
 return Math.max(0,Math.min(MAX_CART_QUANTITY,Math.floor(line.maxQty??MAX_CART_QUANTITY)));
}

export function addCartLine(lines:CartLine[],line:CartLine):{lines:CartLine[];added:boolean}{
 const existing=lines.find(item=>item.variantId===line.variantId);
 const qty=(existing?.qty??0)+line.qty;
 if(!Number.isInteger(line.qty)||line.qty<1||qty>limit(line))return {lines,added:false};
 const next={...line,qty,maxQty:limit(line)};
 return {lines:existing?lines.map(item=>item.variantId===line.variantId?next:item):[...lines,next],added:true};
}

export function changeCartLine(lines:CartLine[],id:string,qty:number):CartLine[]{
 if(!Number.isFinite(qty))return lines;
 return lines.map(item=>item.variantId===id?{...item,qty:Math.min(limit(item),Math.floor(qty))}:item).filter(item=>item.qty>0);
}
