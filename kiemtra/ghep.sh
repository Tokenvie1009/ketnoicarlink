# Thử mở app khác cạnh app này, màn hình kiểu đầu xe: lần 1 máy thường, lần 2 máy cho cửa sổ nổi
O=ketqua; P=com.ttm.carlinkhelper
adb shell settings put system accelerometer_rotation 0; adb shell wm size 1024x600; adb shell wm density 160; sleep 8
adb shell appops set $P SYSTEM_ALERT_WINDOW allow; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity; sleep 10
timeout 300 python3 kiemtra/ghep.py thuong > $O/ghep.txt 2>&1
adb shell am force-stop com.android.settings; adb shell am force-stop $P; adb shell settings put secure enabled_accessibility_services $P/$P.Chia; adb shell settings put secure accessibility_enabled 1; sleep 3; adb shell am start -W -n $P/.MainActivity; sleep 12
timeout 200 python3 kiemtra/ghep.py chia >> $O/ghep.txt 2>&1
adb shell settings delete secure enabled_accessibility_services; adb shell settings put secure accessibility_enabled 0
adb shell settings put global enable_freeform_support 1; adb shell settings put global force_resizable_activities 1; adb reboot; sleep 5; adb wait-for-device
for i in $(seq 1 60); do [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ] && break; sleep 3; done; sleep 60; adb shell input keyevent 82; adb shell wm size 1024x600; adb shell wm density 160; for p in READ_EXTERNAL_STORAGE WRITE_EXTERNAL_STORAGE READ_MEDIA_AUDIO ACCESS_FINE_LOCATION ACCESS_COARSE_LOCATION POST_NOTIFICATIONS; do adb shell pm grant $P android.permission.$p 2>/dev/null; done; sleep 5
adb shell am start -W -n $P/.MainActivity; sleep 15
timeout 300 python3 kiemtra/ghep.py noi >> $O/ghep.txt 2>&1
# bắt Bluetooth với xe khi app đang đóng hẳn: phần gửi nhạc phải tự chạy
adb root; sleep 8; adb wait-for-device; adb shell input keyevent 3; adb shell am kill $P; adb shell am force-stop $P; sleep 3; echo "=== bluetooth, tien trinh truoc: [$(adb shell pidof $P)]" >> $O/ghep.txt
adb shell am broadcast -f 0x20 -a android.bluetooth.device.action.ACL_CONNECTED -n $P/.Bt >> $O/ghep.txt; sleep 6
adb shell dumpsys activity services $P | grep "ServiceRecord\|isForeground" >> $O/ghep.txt; IP=$(adb shell ip -4 addr | grep -oE "inet (10|192)[.0-9]+" | head -1 | cut -c6-); echo "ip $IP" >> $O/ghep.txt
for u in info songs; do adb shell "(printf 'GET /$u HTTP/1.1\r\n\r\n'; sleep 3) | nc $IP 8765" | tail -c 300 | cut -c1-300 >> $O/ghep.txt; echo >> $O/ghep.txt; done; adb shell dumpsys notification --noredact | grep "android.title" | head -4 >> $O/ghep.txt
adb logcat -d | grep -E "AndroidRuntime|VerifyError|carlinkhelper|FATAL|Rejecting" | tail -120 > $O/log2.txt
true
