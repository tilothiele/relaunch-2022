# REGISTRY: Docker-Hub-Namespace, z. B. tilothiele (leer = kein Prefix)
# VERSION: Image-Tag, Standard latest, z. B. 1.0.1
REGISTRY ?=
VERSION ?= latest

IMAGE_PREFIX := $(if $(REGISTRY),$(REGISTRY)/)

WEB_IMAGE := $(IMAGE_PREFIX)rcb-web:$(VERSION)
STRAPI_IMAGE := $(IMAGE_PREFIX)rcb-strapi-5:$(VERSION)

.PHONY: docker-push

docker-push:
	docker build -t $(WEB_IMAGE) rcb-web
	docker build -t $(STRAPI_IMAGE) rcb-strapi-5
	docker push $(WEB_IMAGE)
	docker push $(STRAPI_IMAGE)
