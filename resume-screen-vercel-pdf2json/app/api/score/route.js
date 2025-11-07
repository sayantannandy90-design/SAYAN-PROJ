import { scoreResume } from '@/lib/score';
export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function POST(req){
  try{
    const form=await req.formData();
    const file=form.get("resume");
    if(!file||file.type!=='application/pdf'){
      return new Response(JSON.stringify({error:'Upload PDF'}),{status:400});
    }
    const buf=Buffer.from(await file.arrayBuffer());
    const PDFParser = (await import('pdf2json')).default;
    const parser=new PDFParser();
    const text=await new Promise((resolve)=>{
      parser.on('pdfParser_dataError',()=>resolve(""));
      parser.on('pdfParser_dataReady',(data)=>resolve(JSON.stringify(data)));
      parser.parseBuffer(buf);
    });
    const scored=scoreResume(text,"");
    return Response.json(scored);
  }catch(e){
    return new Response(JSON.stringify({error:'fail'}),{status:500});
  }
}
