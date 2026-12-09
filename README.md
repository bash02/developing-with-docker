## demo app - developing with Docker

This demo app shows a simple user profile app set up using

- index.html with pure js and css styles
- nodejs backend with express module
- mongodb for data storage

All components are docker-based

### With Docker

#### To start the application

Step 1: Create docker network

    docker network create mongo-network

Step 2: start mongodb

    docker run -d -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password --name mongodb --net mongo-network mongo

Step 3: start mongo-express

    docker run -d -p 8081:8081 -e ME_CONFIG_MONGODB_ADMINUSERNAME=admin -e ME_CONFIG_MONGODB_ADMINPASSWORD=password --net mongo-network --name mongo-express -e ME_CONFIG_MONGODB_SERVER=mongodb mongo-express

_NOTE: creating docker-network in optional. You can start both containers in a default network. In this case, just emit `--net` flag in `docker run` command_

Step 4: open mongo-express from browser

    http://localhost:8081

Step 5: create `user-account` _db_ and `users` _collection_ in mongo-express

Step 6: Start your nodejs application locally - go to `app` directory of project

    cd app
    npm install
    node server.js

Step 7: Access you nodejs application UI from browser

    http://localhost:3000

### With Docker Compose

#### To start the application

Step 1: start mongodb and mongo-express

    docker-compose -f docker-compose.yaml up

_You can access the mongo-express under localhost:8080 from your browser_

Step 2: in mongo-express UI - create a new database "my-db"

Step 3: in mongo-express UI - create a new collection "users" in the database "my-db"

Step 4: start node server

    cd app
    npm install
    node server.js

Step 5: access the nodejs application from browser

    http://localhost:3000

#### To build a docker image from the application

    docker build -t my-app:1.0 .

The dot "." at the end of the command denotes location of the Dockerfile.

### Publish with GitHub Actions

On pushes to `main`, the workflow builds and pushes the Docker image to Docker
Hub, then deploys the static profile page to GitHub Pages. Pull requests validate
the Compose configuration and build the image without publishing it.

Add the `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` repository actions secrets.
Enable GitHub Pages in the repository settings and select **GitHub Actions** as
the build and deployment source.

The Docker image is tagged `latest`, with a commit-specific `sha-...` tag. To
publish release versions, push a semantic version tag, for example:

    git tag v1.2.0
    git push origin v1.2.0

This publishes `1.2.0`, `1.2`, and `1` tags. GitHub Pages hosts only the static
frontend; profile edits there are stored in that browser. The Docker Hub image
contains the full Node.js backend and still needs a MongoDB service.

### Automated testing

The project runs two levels of automated tests through GitHub Actions:

- **Unit tests:** `cd app && npm ci && npm test` tests the Express routes for the
  main profile page and profile image.
- **Docker integration tests:** `bash scripts/test-app.sh` starts MongoDB and the
  application with Docker Compose, updates a test profile, retrieves it from
  MongoDB, verifies the profile-picture route, and removes the test containers.

Pull requests run Compose validation, unit tests, integration tests, and the
Docker image build. Pushes to `main` perform the same checks before publishing
and deployment.

# developing-with-docker
