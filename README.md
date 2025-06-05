to LG TV :- ares-install -d LG_TV_H com.oftv.app_1.0.5_all.ipk

Defalt username :- prisoner
Defalt Port :- 9922

ares-setup-device --add target -i "host=192.168.1.17" -i "port=22" -i "username=root" -i "default=true"
ares-novacom --device target --getkey


Build ->             npm run build
Create Package ->    cd dist && ares-package .
Install on device -> ares-install -d target com.oftv.app_3.0.4_all.ipk
Launch on Device ->  ares-launch -d target com.oftv.app
Debug on Device ->   ares-inspect -d target com.oftv.app
