#!/bin/bash
# Chạy trên máy Android ảo: cài app, chạy, chụp màn hình, ghi lỗi
O=ketqua; mkdir -p $O; P=com.ttm.carlinkhelper
adb install -g KetNoiCarLink.apk 2>&1 | tee $O/cai.txt
adb shell appops set $P MANAGE_EXTERNAL_STORAGE allow || true
adb push kiemtra/thu.mp3 /sdcard/Download/thu.mp3; adb push kiemtra/thu2.mp3 /sdcard/Music/thu2.mp3
adb logcat -c
adb emu geo fix 105.8450 21.0245
adb shell am start -W -n $P/.MainActivity | tee -a $O/cai.txt; sleep 12
adb exec-out screencap -p > $O/1-laixe.png
W=$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | cut -dx -f1)
tap(){ adb shell input tap $((W*(2*$1+1)/10)) ${2:-190}; sleep ${3:-4}; }
for i in $(seq 1 14); do adb emu geo fix 105.8450 $(python3 -c "print(21.0245+$i*0.00014)") >/dev/null; sleep 1; done
adb exec-out screencap -p > $O/2-chay.png
tap 2; sleep 8; adb exec-out screencap -p > $O/3-nhac.png
# bấm bài đầu tiên theo vị trí trong cây giao diện
adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull /sdcard/u.xml $O/u.xml >/dev/null 2>&1
python3 - <<'P' > $O/diem.txt
import re
s=open('ketqua/u.xml',encoding='utf8').read()
m=[x for x in re.finditer(r'text="([^"]*)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',s) if 'Bai thu' in x.group(1)]
if m:x=m[0];print((int(x[2])+int(x[4]))//2,(int(x[3])+int(x[5]))//2)
P
[ -s $O/diem.txt ] && adb shell input tap $(cat $O/diem.txt); sleep 5
adb exec-out screencap -p > $O/4-phat.png; adb shell dumpsys media.audio_flinger 2>/dev/null | grep -c Active > $O/am.txt
adb shell dumpsys audio | grep -iE "carlinkhelper|state:started" | head -8 >> $O/am.txt
tap 1; sleep 6; adb exec-out screencap -p > $O/5-bando.png
tap 4; adb exec-out screencap -p > $O/6-caidat.png
adb shell dumpsys activity services $P | head -40 > $O/dichvu.txt
adb shell pidof $P | tee $O/pid.txt
adb shell input keyevent HOME; sleep 2; adb shell input swipe $((W/2)) 1500 $((W/2)) 300 200; sleep 3; adb exec-out screencap -p > $O/7-icon.png
adb logcat -d > $O/log-day-du.txt
grep -E "AndroidRuntime|VerifyError|carlinkhelper|chromium|FATAL|Rejecting|ResourceType" $O/log-day-du.txt | head -150 > $O/log.txt; rm $O/log-day-du.txt
true
