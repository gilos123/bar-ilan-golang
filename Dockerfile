# The hosted Gopher Quest API (leaderboard), deployed on Render (see render.yaml).
# The front end in static/ is built and committed already, so no Node is needed.
FROM golang:1.24 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /gopherquest .

# A tiny image with no shell and no Go toolchain. That is why GQ_RUN=off:
# player code runs in the browser, and this server never runs strangers' code.
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /gopherquest /gopherquest
ENV GQ_RUN=off
EXPOSE 8080
ENTRYPOINT ["/gopherquest"]
