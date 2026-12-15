import re
import os; d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src')+'/'
p1=open(d+'p1.html').read(); head=p1.rstrip()[:-len('<script>')]
parts=[head,open(d+'assets.html').read(),open(d+'carassets.html').read(),'<script>\n']+[open(d+f).read() for f in ['p2.js','p3.js','p4.js','p5.js','p6a.js','p7.js','p8.js','p9.js','p10.js','p11.js','p12.js','p13.js','p14.js','p15.js','p16.js','p17.js','p6b.js']]
s=''.join(parts); open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'port-lumen.html'),'w').write(s)
m=re.findall(r'<script>\n(\(async function.*?)</script>',s,re.S); open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'check.js'),'w').write(m[0])
