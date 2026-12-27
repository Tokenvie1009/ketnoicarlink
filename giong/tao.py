# Tạo giọng thử (máy đọc) và lấy nhạc có lời miễn phí để đo bộ nghe "ê em". Chỉ dùng trong lúc thử, không lưu lại.
import time,asyncio,edge_tts,os,subprocess,json,urllib.request,urllib.parse,random
os.makedirs('d/v',exist_ok=True);os.makedirs('d/m',exist_ok=True)
def ff(a,b,x=[]):subprocess.run(['ffmpeg','-y','-loglevel','error','-i',a]+x+['-ac','1','-ar','16000','-f','s16le',b],check=False)
async def main():
    al=await edge_tts.list_voices();V=[v['ShortName'] for v in al if v['Locale']=='vi-VN' or 'Multilingual' in v['ShortName']][:14];print(V)
    P={'w':'Ê em!','c0':'Chuyển bài.','c1':'Tạm dừng.','c2':'Tăng âm lượng.','c3':'Nhỏ âm lượng.','wc0':'Ê em, chuyển bài.','wc1':'Ê em, tạm dừng.','wc2':'Ê em, tăng âm lượng.','wc3':'Ê em, nhỏ âm lượng.'}
    S=['Anh em mình đi ăn cơm nhé, em ơi.','Em về nhà lúc mấy giờ thế?','Chị em gái đi chợ mua thịt bò với rau muống.','Đoạn đường này đang sửa nên đi chậm thôi.','Phía trước có biển báo hạn chế tốc độ năm mươi.','Hôm nay trời mưa to quá, bật gạt nước lên.','Thế em có thích bài hát này không?','Đêm qua em xem phim gì mà thức khuya thế?','Bài này hay quá, để nghe thêm một lần nữa.','Rẽ phải ở ngã tư rồi đi thẳng khoảng hai trăm mét.','Mẹ em bảo tối nay về sớm ăn cơm.','Xe này máy êm lắm, đi đường dài không mệt.']
    sem=asyncio.Semaphore(6)
    async def one(v,k,t,r,p):
        f='d/v/%s_%s_%d_%d'%(v.split('-',2)[2].replace('Neural','').replace('Multilingual','M'),k,r,p)
        async with sem:
            for i in range(6):
                try:
                    await edge_tts.Communicate(t,v,rate='%+d%%'%r,pitch='%+dHz'%p).save(f+'.mp3');ff(f+'.mp3',f+'.raw');os.remove(f+'.mp3');return
                except Exception as e:await asyncio.sleep(2)
            print('hong',f)
    J=[]
    for v in V:
        for k,t in P.items():
            for r,p in ([(0,0),(-12,3),(14,-3),(6,6),(-6,-6),(20,4),(-18,-2),(10,-8)] if len(k)<3 else [(0,0),(12,4),(-10,-4)]):J.append(one(v,k,t,r,p))
        for i,t in enumerate(S):J.append(one(v,'s%d'%i,t,0,0))
    await asyncio.gather(*J)
asyncio.run(main())
def get(u,f):
    time.sleep(6)
    try:
        q=urllib.request.Request(u,headers={'User-Agent':'ketnoicarlink-test/1.0 (github.com/Tokenvie1009/ketnoicarlink)'});open(f,'wb').write(urllib.request.urlopen(q,timeout=60).read());return 1
    except Exception as e:print('hong',u,e)
n=0
for q in ['Tiến quân ca lời','folk song sung vocal','blues song vocals','a cappella song']+ ['Vietnamese song vocal','quan họ','dân ca Việt Nam','nhạc Việt Nam','pop song vocals','rock song vocals English','love song singer']:
    a='https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|size|mime&gsrsearch='+urllib.parse.quote(q+' filetype:audio')
    try:R=json.loads(urllib.request.urlopen(urllib.request.Request(a,headers={'User-Agent':'ketnoicarlink-test/1.0'}),timeout=30).read()).get('query',{}).get('pages',{})
    except Exception as e:print(q,e);continue
    for p in R.values():
        i=p['imageinfo'][0]
        if i['size']<3e5 or i['size']>2.5e7:continue
        if get(i['url'],'d/m/x'):
            ff('d/m/x','d/m/%02d.raw'%n,['-t','150']);print(n,p['title'],os.path.getsize('d/m/%02d.raw'%n)/32000 if os.path.exists('d/m/%02d.raw'%n) else 0);n+=1
