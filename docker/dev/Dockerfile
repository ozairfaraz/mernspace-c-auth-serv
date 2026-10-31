# Use the official Node.js image as our base
FROM node:18

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to first to leverage Docker cache
COPY package*.json ./

# Install app dependencies
RUN npm install

# Copy the rest of out app's source code into the container
COPY . .

# Expose the port the app will run on
EXPOSE 3000

# The command to run our app
CMD ["npm", "run", "dev"]
