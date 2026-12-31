.PHONY: dev build test server-test

dev:
	npm run dev

build:
	npm run build

test:
	npm test

server-test:
	cd server && pytest -v
