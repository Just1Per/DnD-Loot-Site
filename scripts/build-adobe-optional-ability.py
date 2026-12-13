#!/usr/bin/env python3
"""Extract the static optional-ability frame and coordinates; never execute PDF JS or export filled values."""
import argparse, hashlib, json, pathlib
import fitz
from PIL import Image

FIELDS={'Text.HoS.Ability':('Optional ability label',6.5),'HoS':('Optional ability score',7),'HoS Mod':('Optional ability modifier',18),'Text.HoS.Save':('Optional save label',7),'HoS ST Prof':('Optional saving throw proficiency',8.7),'HoS ST Mod':('Optional saving throw total',7.7)}

def export(source,target,source_version='Unverified'):
    doc=fitz.open(source);page=doc[0];widgets=list(page.widgets() or []);frame=next(w for w in widgets if w.field_name=='Image.HoS');rect=frame.rect;fields=[];alternate={}
    for w in widgets:
        name=w.field_name
        if name in FIELDS:
            label,size=FIELDS[name];fields.append({'id':name,'label':label,'kind':'checkbox' if name.endswith(' Prof') else 'text','rect':[round(v,3) for v in w.rect],'fontSize':size,'printable':True})
        if name in ['Vision','Passive Perception']:
            # Acrobat addresses the second widget as field.1; both share the same name/value.
            if name in alternate:alternate[name]=[round(v,3) for v in w.rect]
            else:alternate[name]=None
        if name=='Image.HoS':doc.xref_set_key(w.xref,'F','4')
        else:page.delete_widget(w)
    if len(fields)!=len(FIELDS) or any(v is None for v in alternate.values()) or set(alternate)!=set(['Vision','Passive Perception']):raise ValueError('The source optional-ability controls are incomplete.')
    target.mkdir(parents=True,exist_ok=True);pix=page.get_pixmap(matrix=fitz.Matrix(3,3),clip=rect,alpha=False)
    Image.frombytes('RGB',(pix.width,pix.height),pix.samples).save(target/'optional-ability.webp',format='WEBP',lossless=True,method=6)
    report={'format':1,'sourceVersion':source_version,'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'scope':'Static frame, field names and coordinates only; all other widgets, filled values and scripts are excluded.','artwork':{'asset':'optional-ability.webp','rect':[round(v,3) for v in rect]},'replacements':alternate,'fields':fields}
    (target/'optional-ability.json').write_text(json.dumps(report,indent=2)+'\n')
    main=target/'page-1.json'
    if main.exists():
        page_data=json.loads(main.read_text());page_data['optionalAbility']=report;main.write_text(json.dumps(page_data,ensure_ascii=False,separators=(',',':'))+'\n')
    doc.close();return report

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('pdf',type=pathlib.Path);parser.add_argument('--output',type=pathlib.Path,default=pathlib.Path('data/adobe-pages'));parser.add_argument('--source-version',required=True);args=parser.parse_args();report=export(args.pdf,args.output,args.source_version);print('Exported optional ability frame and '+str(len(report['fields']))+' controls; no filled values or JS.')
