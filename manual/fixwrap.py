# 한글이 단어 중간에서 끊기지 않게 모든 문단에 eaLnBrk="0"
import zipfile,re,sys,shutil
src=sys.argv[1];tmp=src+'.tmp'
with zipfile.ZipFile(src) as zi,zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED) as zo:
    for it in zi.infolist():
        d=zi.read(it.filename)
        if re.match(r'ppt/(slides|slideLayouts|slideMasters)/[^/]+\.xml$',it.filename):
            s=d.decode('utf8');s=re.sub(r'<a:pPr(?![^>]*eaLnBrk)','<a:pPr eaLnBrk="0"',s);d=s.replace('<a:p><a:r>','<a:p><a:pPr eaLnBrk="0"/><a:r>').encode('utf8')
        zo.writestr(it,d)
shutil.move(tmp,src)
