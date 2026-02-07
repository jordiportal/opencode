FROM node:20-alpine

ENV NG_CLI_ANALYTICS=false

WORKDIR /workspace

RUN npm config set fund false \
  && npm config set audit false

COPY start.sh /start.sh
RUN chmod +x /start.sh

EXPOSE 4200

CMD ["/start.sh"]
