## Document
Health check: [http://hostname/api/v1](http://hostname/api/v1) \
Api doc: [http://hostname/apidoc](http://hostname/apidoc) \

## Installation
Install Node12, pm2, docker, docker-compose
```bash
cd nest-base
npm install
```

## Config & Pre-Run
Create  file `.env` from file `.env.example`. \
Run the migration corresponding to the version according to the README_version at `./src/migrations`
Run sql files in `templates/sql_scripts` 

## Running the app
### dev mode
```
docker-compose up -d
npm run start:dev
```