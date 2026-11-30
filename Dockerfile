FROM node:22-slim
WORKDIR /srv/orbital
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY members ./members
COPY index.html anim.css anim.js app.css app-orbital-v21.js auth.css auth.js cards.css cloud.js dice3d.js frac.js lesson.css manifest.webmanifest motion.css motion-orbital-v21.js orbital-v21.css orbital-v21.js tip.css ui.css ./
COPY data ./data
COPY cards ./cards
COPY logos ./logos
COPY icons ./icons
COPY clang ./clang
COPY pyodide ./pyodide
USER node
EXPOSE 3000
CMD ["npm","start"]
