# Thử mở app khác cạnh app này, màn hình kiểu đầu xe: lần 1 máy thường, lần 2 máy cho cửa sổ nổi
O=ketqua; P=com.ttm.carlinkhelper
adb shell settings put system accelerometer_rotation 0; adb shell wm size 1024x600; adb shell wm density 160; sleep 8
adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity; sleep 10
timeout 300 python3 kiemtra/ghep.py thuong > $O/ghep.txt 2>&1
adb shell settings put global enable_freeform_support 1; adb shell settings put global force_resizable_activities 1; adb reboot; sleep 5; adb wait-for-device
for i in $(seq 1 60); do [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ] && break; sleep 3; done; sleep 20; adb shell input keyevent 82
adb shell am start -W -n $P/.MainActivity; sleep 15
timeout 300 python3 kiemtra/ghep.py noi >> $O/ghep.txt 2>&1
adb logcat -d | grep -E "AndroidRuntime|VerifyError|carlinkhelper|FATAL|Rejecting" | tail -120 > $O/log.txt
true
