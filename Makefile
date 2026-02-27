.PHONY: init dev build preview test test-watch deploy

init:
	npm install

dev:
	npm run dev

build:
	npm run build

preview:
	npm run preview

test:
	npm run test

test-watch:
	npm run test:watch

deploy:
	npm run build && npx gh-pages -d dist
