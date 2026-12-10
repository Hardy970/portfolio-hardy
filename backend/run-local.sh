#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

if [[ -x .tooling/java/bin/java ]]; then
  export JAVA_HOME="$PWD/.tooling/java"
fi

maven_args=()
if [[ -x .tooling/maven/bin/mvn ]]; then
  maven="$PWD/.tooling/maven/bin/mvn"
  maven_args+=("-Dmaven.repo.local=$PWD/.tooling/m2")
else
  maven=mvn
fi

if [[ -z "${PORTFOLIO_ADMIN_PASSWORD:-}" && -r .tooling/admin-password ]]; then
  PORTFOLIO_ADMIN_PASSWORD=$(<.tooling/admin-password)
  export PORTFOLIO_ADMIN_PASSWORD
fi

export SERVER_ADDRESS="${SERVER_ADDRESS:-127.0.0.1}"
export SERVER_PORT="${SERVER_PORT:-8080}"
exec "$maven" "${maven_args[@]}" spring-boot:run "$@"
