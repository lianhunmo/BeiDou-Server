#!/bin/sh

# cover write
mkdir -p logs

./jdk-21.0.11+10-jre/bin/java \
  -Xms2g -Xmx2g \
  -XX:MaxMetaspaceSize=512m \
  -XX:MaxDirectMemorySize=256m \
  -XX:+HeapDumpOnOutOfMemoryError \
  -XX:HeapDumpPath=logs \
  "-Xlog:gc*:file=logs/gc.log:time,uptime,level,tags:filecount=10,filesize=10M" \
  -Dspring.config.location=application.yml \
  -jar BeiDou.jar &