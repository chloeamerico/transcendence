FROM docker.io/owasp/modsecurity-crs:nginx

USER root

RUN rm -rf /usr/share/nginx/html/* && rm -rf /etc/nginx/conf.d/default.conf

RUN mkdir /nginx_conf /modsecurity_conf
COPY ./tools/default.conf /nginx_conf/default.conf
COPY ./tools/modsecurity-override.conf /modsecurity_conf/.
COPY ./tools/docker-entrypoint.sh docker-entrypoint.sh
RUN chmod +x docker-entrypoint.sh
COPY ./tools/generate_cert.sh /usr/local/bin/generate_cert.sh

RUN chmod +x /usr/local/bin/generate_cert.sh && ./usr/local/bin/generate_cert.sh