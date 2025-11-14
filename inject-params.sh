#! /bin/bash

ENV_VAR_PREFIX=$1
PARAMS=$(aws ssm get-parameters-by-path --path $(echo $ENV_VAR_PREFIX) --output json)

# Dynamically injects params from AWS Parameter Store into env-specific config file
# TODO: Conditionally add variables to prod .env file
jq -r --compact-output '.[] | .[]' <<< $PARAMS | while read PARAM; do
  PARAM_NAME=$( echo $( jq -r '.Name' <<< "${PARAM}" ) | rev | cut -d/ -f1 | rev )
  PARAM_VALUE=$( jq -r '.Value' <<< ${PARAM} )
  echo "$PARAM_NAME=$PARAM_VALUE" >> .env
done

# Uncomment this only when debugging pipeline
cat .env