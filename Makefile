ENGINE ?= docker

ifeq ($(ENGINE), podman)
    BUILD_ENV = BUILDAH_FORMAT=docker
else
    BUILD_ENV =
endif

all: build up

build:
	$(BUILD_ENV) $(ENGINE) compose -f srcs/docker-compose.yaml build

up:
	$(ENGINE) compose -f srcs/docker-compose.yaml up -d

down:
	$(ENGINE) compose -f srcs/docker-compose.yaml down --remove-orphans

reup: down all up

clean: down
ifeq ($(ENGINE), podman)
	$(ENGINE) pod rm -a -f 2>/dev/null || true
	$(ENGINE) rm -a -f 2>/dev/null || true
	$(ENGINE) image prune -f 2>/dev/null || true
endif
	$(ENGINE) system prune -a -f --volumes

re: clean all

.PHONY: all up down reup clean re