#FROM 829324643700.dkr.ecr.ap-south-1.amazonaws.com/ubuntu:latest
FROM 829324643700.dkr.ecr.ap-south-1.amazonaws.com/node-20-slim

WORKDIR /src

# Copy package files
COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

# Install dependencies
RUN apt-get update

RUN apt install curl -y
RUN curl -sL https://deb.nodesource.com/setup_20.x | bash -

RUN apt install nodejs -y
RUN node -v

# Copying rest of the application to app directory
COPY . /src

# Installing npm for DOCKER
RUN npm install
RUN npm install pm2 -g

# Build application
RUN npm run build

EXPOSE 3000

CMD ["pm2-runtime", "/src/ecosystem.config.js"]

# pm2-logrotate setup
RUN pm2 install pm2-logrotate
#RUN pm2 set pm2-logrotate:compress true
RUN pm2 set pm2-logrotate:retain 2
# Expose port
EXPOSE 3000

