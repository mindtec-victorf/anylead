FROM node:24-slim
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY widget ./widget
RUN useradd --system --uid 10002 anylead && mkdir -p /data && chown anylead /data && chmod 700 /data
ENV ANYLEAD_SITE=/data/site.json ANYLEAD_DB=/data/anylead.db ANYLEAD_BIND=0.0.0.0:8790
USER anylead
VOLUME /data
EXPOSE 8790
CMD ["node", "src/node.js"]
