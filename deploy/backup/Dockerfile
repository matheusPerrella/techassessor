FROM postgres:19-alpine
RUN apk add --no-cache age tzdata
COPY backup.sh restaurar.sh loop.sh /usr/local/bin/
RUN chmod 755 /usr/local/bin/backup.sh /usr/local/bin/restaurar.sh /usr/local/bin/loop.sh
ENTRYPOINT ["/usr/local/bin/loop.sh"]
